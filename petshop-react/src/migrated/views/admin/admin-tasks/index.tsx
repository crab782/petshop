// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-tasks/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { Search, RefreshCw, Plus, Edit, Trash2, Play } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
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
import { getTasks, addTask, updateTask, deleteTask, executeTask, type Task } from '@/api/admin'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'TaskManagement'
})

const loading = ref(false)
const taskList = ref<Task[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('添加任务')
const isEdit = ref(false)
const currentTaskId = ref<number | null>(null)

const filterName = ref('')
const filterType = ref('')
const filterStatus = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const formData = ref({
  name: '',
  type: '',
  description: '',
  cronExpression: '',
  executeTime: ''
})

const formErrors = ref<Record<string, string>>({})

const taskTypes = [
  { value: 'scheduled', label: '定时任务' },
  { value: 'one-time', label: '一次性任务' },
  { value: 'recurring', label: '循环任务' }
]

const statusMap: Record<string, { label: string; variant: 'default' | 'success' | 'destructive' | 'warning' | 'secondary' | 'outline' }> = {
  pending: { label: '待执行', variant: 'warning' },
  running: { label: '执行中', variant: 'default' },
  completed: { label: '已完成', variant: 'success' },
  failed: { label: '失败', variant: 'destructive' }
}

const filteredList = computed(() => {
  let result = taskList.value

  if (filterName.value) {
    result = result.filter(item => item.name.toLowerCase().includes(filterName.value.toLowerCase()))
  }
  if (filterType.value) {
    result = result.filter(item => item.type === filterType.value)
  }
  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }

  pagination.value.total = result.length
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return result.slice(start, end)
})

const loadTasks = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterName.value) params.name = filterName.value
    if (filterType.value) params.type = filterType.value
    if (filterStatus.value) params.status = filterStatus.value

    const data = await getTasks(params)
    taskList.value = data || []
    pagination.value.total = taskList.value.length
  } catch (error) {
    toast.error('加载任务列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTasks()
}

const handleRefresh = () => {
  filterName.value = ''
  filterType.value = ''
  filterStatus.value = ''
  pagination.value.current = 1
  loadTasks()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleAdd = () => {
  dialogTitle.value = '添加任务'
  isEdit.value = false
  currentTaskId.value = null
  formData.value = {
    name: '',
    type: '',
    description: '',
    cronExpression: '',
    executeTime: ''
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleEdit = (row: Task) => {
  dialogTitle.value = '编辑任务'
  isEdit.value = true
  currentTaskId.value = row.id
  formData.value = {
    name: row.name,
    type: row.type,
    description: row.description || '',
    cronExpression: row.cronExpression || '',
    executeTime: row.executeTime || ''
  }
  formErrors.value = {}
  dialogVisible.value = true
}

const handleDelete = async (row: Task) => {
  try {
    await deleteTask(row.id)
    toast.success('删除成功')
    loadTasks()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleExecute = async (row: Task) => {
  try {
    await executeTask(row.id)
    toast.success('任务已触发执行')
    loadTasks()
  } catch (error) {
    toast.error('执行失败')
  }
}

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.name) {
    formErrors.value.name = '请输入任务名称'
  }
  if (!formData.value.type) {
    formErrors.value.type = '请选择任务类型'
  }
  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  try {
    if (isEdit.value && currentTaskId.value) {
      await updateTask(currentTaskId.value, formData.value)
      toast.success('更新成功')
    } else {
      await addTask(formData.value)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    loadTasks()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

const handleDeleteConfirm = async (row: Task) => {
  handleDelete(row)
}

onMounted(() => {
  loadTasks()
})

    return { __jsx: () => (
<div className={"vs-z7rter task-management p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>任务管理</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>任务名称</label>
<div className={"relative w-[200px]"}><Search className={"absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-8"} value={filterName.value ?? ''} onChange={(e) => { filterName.value = e.target?.value ?? e }} placeholder={"请输入任务名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>任务类型</label>
<Select value={filterType.value} onValueChange={(v) => { filterType.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
{(taskTypes)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>任务状态</label>
<Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待执行</SelectItem>
<SelectItem value={"running"}>执行中</SelectItem>
<SelectItem value={"completed"}>已完成</SelectItem>
<SelectItem value={"failed"}>失败</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleRefresh}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-3"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>任务列表</CardTitle>
<Button size={"sm"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 添加任务 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-left w-24"}>任务 ID</th>
<th className={"p-3 text-left"}>任务名称</th>
<th className={"p-3 text-left w-32"}>任务类型</th>
<th className={"p-3 text-left w-48"}>执行时间</th>
<th className={"p-3 text-left w-24"}>状态</th>
<th className={"p-3 text-left"}>执行结果</th>
<th className={"p-3 text-left w-56"}>操作</th></tr></thead>
<tbody >{(filteredList.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"p-3 text-sm"}>{row.id}</td>
<td className={"p-3 text-sm font-medium"}>{row.name}</td>
<td className={"p-3 text-sm"}>{taskTypes.find(t => t.value === row.type)?.label || row.type}</td>
<td className={"p-3 text-sm"}>{formatDate(row.executeTime)}</td>
<td className={"p-3"}><Badge variant={statusMap[row.status]?.variant || 'outline'}>{statusMap[row.status]?.label || row.status}</Badge></td>
<td className={"p-3 text-sm truncate max-w-[200px]"}>{row.result || '-'}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button size={"sm"} disabled={row.status === 'running'} onClick={(e) => { handleExecute(row) }}><Play className={"h-3.5 w-3.5 mr-1"} />
 执行 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3.5 w-3.5 mr-1"} />
 编辑 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDeleteConfirm(row) }}><Trash2 className={"h-3.5 w-3.5 mr-1"} />
 删除 </Button></div></td></tr>))}
{filteredList.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"7"}> 暂无数据 </td></tr>) : null}</tbody></table></div>)}
null
{pagination.value?.total > 0 ? (<div className={"mt-4 flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10 / 页</SelectItem>
<SelectItem value={"20"}>20 / 页</SelectItem>
<SelectItem value={"50"}>50 / 页</SelectItem>
<SelectItem value={"100"}>100 / 页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}> 上一页 </Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.current * pagination.value?.pageSize >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}> 下一页 </Button></div></div></div>) : null}</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>任务名称</label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入任务名称"} className={cn("", formErrors.value?.name ? 'border-red-500' : '')} />
{formErrors.value?.name ? (<p className={"text-xs text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>任务类型</label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger className={cn("", formErrors.value?.type ? 'border-red-500' : '')}><SelectValue placeholder={"请选择任务类型"} /></SelectTrigger>
<SelectContent >{(taskTypes)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select>
{formErrors.value?.type ? (<p className={"text-xs text-red-500"}>{formErrors.value?.type}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>任务描述</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"} value={formData.value?.description ?? ''} onChange={(e) => { formData.value.description = e.target.value }} placeholder={"请输入任务描述"} rows={"3"} /></div>
{formData.value?.type === 'scheduled' ? (<div className={"space-y-2"}><label className={"text-sm font-medium"}>Cron 表达式</label>
<Input value={formData.value?.cronExpression ?? ''} onChange={(e) => { formData.value.cronExpression = e.target?.value ?? e }} placeholder={"请输入 Cron 表达式，如 0 0 * * *"} /></div>) : null}
<div className={"space-y-2"}><label className={"text-sm font-medium"}>执行时间</label>
<Input value={formData.value?.executeTime ?? ''} onChange={(e) => { formData.value.executeTime = e.target?.value ?? e }} type={"datetime-local"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
