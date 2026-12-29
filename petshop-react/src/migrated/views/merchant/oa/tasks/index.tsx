// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/tasks/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, Trash2, RefreshCw, LayoutGrid, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import type { Task, TaskQuery } from '@/api/oa'
import { getMyTasks, cancelTask } from '@/api/merchant/oa/task'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { computed } from '@/migration/compat'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = getRouter()
const router = getRouter()

const loading = ref(false)
const taskList = ref<Task[]>([])
const total = ref(0)

const queryParams = reactive<TaskQuery>({
  page: 1,
  pageSize: 10,
  status: undefined,
  priority: undefined,
  assigneeId: undefined,
  keyword: undefined
})

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const priorityOptions = [
  { value: 'low', label: '低', class: 'bg-gray-100 text-gray-800' },
  { value: 'medium', label: '中', class: 'bg-yellow-100 text-yellow-800' },
  { value: 'high', label: '高', class: 'bg-orange-100 text-orange-800' },
  { value: 'urgent', label: '紧急', class: 'bg-red-100 text-red-800' }
]

const statusOptions = [
  { value: 'todo', label: '待处理', class: 'bg-gray-100 text-gray-800' },
  { value: 'in_progress', label: '进行中', class: 'bg-blue-100 text-blue-800' },
  { value: 'completed', label: '已完成', class: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: '已取消', class: 'bg-red-100 text-red-800' }
]

const getTaskList = async () => {
  loading.value = true
  try {
    const res = await getMyTasks(queryParams)
    taskList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取任务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.status = undefined
  queryParams.priority = undefined
  queryParams.assigneeId = undefined
  queryParams.keyword = undefined
  getTaskList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getTaskList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getTaskList()
}

const viewDetail = (row: Task) => {
  router.push(`/merchant/oa/tasks/detail?id=${row.id}`)
}

const handleEdit = (row: Task) => {
  router.push(`/merchant/oa/tasks/create?id=${row.id}`)
}

const handleCancel = async (row: Task) => {
  if (row.status !== 'todo' && row.status !== 'in_progress') {
    toast.warning('当前状态无法取消')
    return
  }
  
  if (!confirm('确定要取消该任务吗？')) return
  
  try {
    await cancelTask(row.id)
    toast.success('取消成功')
    getTaskList()
  } catch (error: any) {
    console.error('取消任务失败:', error)
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const goToKanban = () => {
  router.push('/merchant/oa/tasks/kanban')
}

const getPriorityClass = (priority: string) => {
  return priorityOptions.find(opt => opt.value === priority)?.class || 'bg-gray-100 text-gray-800'
}

const getPriorityLabel = (priority: string) => {
  return priorityOptions.find(opt => opt.value === priority)?.label || priority
}

const getStatusClass = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.class || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  return statusOptions.find(opt => opt.value === status)?.label || status
}

const getProgressColor = (progress: number, status: string) => {
  if (status === 'completed') return 'bg-green-500'
  if (progress >= 75) return 'bg-green-500'
  if (progress >= 50) return 'bg-yellow-500'
  if (progress >= 25) return 'bg-orange-500'
  return 'bg-blue-500'
}

onMounted(() => {
  getTaskList()
})

    return { __jsx: () => (
<div className={"vs-1e40c5 oa-tasks"}><Card ><CardHeader className={"pb-4"}><div className={"flex justify-between items-center"}><CardTitle className={"text-lg font-semibold"}>任务管理</CardTitle>
<div className={"flex gap-2"}><Button variant={"outline"} size={"icon"} onClick={goToKanban} title={"看板视图"}><LayoutGrid className={"h-4 w-4"} /></Button>
<Button className={"bg-primary"} onClick={(e) => { $router.push('/merchant/oa/tasks/create') }}><Plus className={"h-4 w-4 mr-1"} />
 创建任务 </Button></div></div></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>优先级</label>
<Select ><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(priorityOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索</label>
<Input className={"w-[200px]"} placeholder={"搜索任务标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getTaskList)(e) }} /></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={getTaskList}><Search className={"h-4 w-4 mr-1"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={queryParams.pageSize.toString()} onValueChange={(v) => handlePageSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === 1} onClick={(e) => { handlePageChange(queryParams.page - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{queryParams.page}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(queryParams.page + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={queryParams.page === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
