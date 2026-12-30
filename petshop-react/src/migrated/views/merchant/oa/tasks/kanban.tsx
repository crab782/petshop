// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/tasks/kanban.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, AlertTriangle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Task } from '@/api/oa'
import { getTasks, updateTask } from '@/api/oa'

export const Kanban = KanbanPage
export default function KanbanPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)

const todoTasks = ref<Task[]>([])
const inProgressTasks = ref<Task[]>([])
const completedTasks = ref<Task[]>([])

const getTaskList = async () => {
  loading.value = true
  try {
    const res = await getTasks({ page: 1, pageSize: 100, status: undefined })
    todoTasks.value = res.list.filter(t => t.status === 'todo')
    inProgressTasks.value = res.list.filter(t => t.status === 'in_progress')
    completedTasks.value = res.list.filter(t => t.status === 'completed')
  } catch (error) {
    console.error('获取任务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleDragStart = (e: DragEvent, task: Task) => {
  if (e.dataTransfer) {
    e.dataTransfer.setData('taskId', task.id.toString())
  }
}

const handleDrop = async (e: DragEvent, status: string) => {
  e.preventDefault()
  const taskId = e.dataTransfer?.getData('taskId')
  if (!taskId) return

  try {
    await updateTask(Number(taskId), { status: status as any })
    toast.success('更新成功')
    getTaskList()
  } catch (error) {
    console.error('更新任务状态失败:', error)
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
}

const viewDetail = (task: Task) => {
  router.push(`/merchant/oa/tasks/detail?id=${task.id}`)
}

const goBack = () => {
  router.push('/merchant/oa/tasks')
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
    low: 'outline',
    medium: 'default',
    high: 'destructive',
    urgent: 'destructive'
  }
  return map[priority] || 'default'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const isUrgent = (dueDate: string) => {
  const now = new Date()
  const due = new Date(dueDate)
  const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diff <= 3 && diff > 0
}

const isOverdue = (dueDate: string, status: string) => {
  if (status === 'completed') return false
  return new Date(dueDate) < new Date()
}

const stats = computed(() => {
  const allTasks = [...todoTasks.value, ...inProgressTasks.value, ...completedTasks.value]
  const now = new Date()
  return {
    total: allTasks.length,
    overdue: allTasks.filter(t => t.status !== 'completed' && new Date(t.dueDate) < now).length
  }
})

onMounted(() => {
  getTaskList()
})

    return { __jsx: () => (
<div className={"vs-4y13f2 task-kanban"}><Card ><CardHeader ><div className={"flex flex-wrap items-center gap-4"}><Button className={"flex items-center gap-2"} variant={"ghost"} onClick={goBack}><ArrowLeft className={"w-4 h-4"} />
 返回 </Button>
<h2 className={"text-xl font-semibold flex-1"}>任务看板</h2>
<div className={"flex gap-2"}><Badge variant={"outline"}>总计：
{stats.value?.total}</Badge>
<Badge variant={"destructive"}>超期：
{stats.value?.overdue}</Badge></div>
<Button className={"flex items-center gap-2"} onClick={(e) => { router.push('/merchant/oa/tasks/create') }}><Plus className={"w-4 h-4"} />
 创建任务 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"flex gap-5 overflow-x-auto min-h-[600px]"}><div className={"flex-1 min-w-[300px] bg-muted rounded-lg p-4"} onDragOver={handleDragOver} onDrop={(e) => { handleDrop(e, 'todo') }}><div className={"flex justify-between items-center mb-4 pb-3 border-b-2 border-gray-400"}><h3 className={"text-base font-semibold"}>待处理</h3>
<Badge variant={"outline"}>{todoTasks.value?.length}</Badge></div>
<div className={"flex flex-col gap-3"}>{(todoTasks.value)?.map((task) => (<div key={task.id} draggable={"true"} onDragStart={(e) => { handleDragStart(e, task) }} onClick={(e) => { viewDetail(task) }} className={cn("bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 border-l-[3px] border-l-transparent", {
                  'border-l-yellow-500 bg-yellow-50': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'border-l-red-500 bg-red-50': isOverdue(task.dueDate, task.status)
                })}><div className={"flex justify-between items-start gap-2 mb-3"}><div className={"font-semibold text-sm flex-1"}>{task.title}</div>
{isOverdue(task.dueDate, task.status) ? (<AlertTriangle className={"w-4 h-4 text-red-500 flex-shrink-0"} />) : ((isUrgent(task.dueDate) ? (<AlertTriangle className={"w-4 h-4 text-yellow-500 flex-shrink-0"} />) : null))}
{isUrgent(task.dueDate) ? (<AlertTriangle className={"w-4 h-4 text-yellow-500 flex-shrink-0"} />) : null}</div>
<div className={"flex justify-between items-center mb-3"}><Badge className={"text-xs"} variant={getPriorityVariant(task.priority)}>{getPriorityLabel(task.priority)}</Badge>
<span className={"text-xs text-muted-foreground"}>{task.assigneeName}</span></div>
<div className={cn("text-xs", {
                  'text-red-500': isOverdue(task.dueDate, task.status),
                  'text-yellow-500': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'text-muted-foreground': !isOverdue(task.dueDate, task.status) && !isUrgent(task.dueDate)
                })}> 截止：
{formatDate(task.dueDate)}</div></div>))}</div></div>
<div className={"flex-1 min-w-[300px] bg-muted rounded-lg p-4"} onDragOver={handleDragOver} onDrop={(e) => { handleDrop(e, 'in_progress') }}><div className={"flex justify-between items-center mb-4 pb-3 border-b-2 border-blue-500"}><h3 className={"text-base font-semibold"}>进行中</h3>
<Badge variant={"default"}>{inProgressTasks.value?.length}</Badge></div>
<div className={"flex flex-col gap-3"}>{(inProgressTasks.value)?.map((task) => (<div key={task.id} draggable={"true"} onDragStart={(e) => { handleDragStart(e, task) }} onClick={(e) => { viewDetail(task) }} className={cn("bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 border-l-[3px] border-l-transparent", {
                  'border-l-yellow-500 bg-yellow-50': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'border-l-red-500 bg-red-50': isOverdue(task.dueDate, task.status)
                })}><div className={"flex justify-between items-start gap-2 mb-3"}><div className={"font-semibold text-sm flex-1"}>{task.title}</div>
{isOverdue(task.dueDate, task.status) ? (<AlertTriangle className={"w-4 h-4 text-red-500 flex-shrink-0"} />) : ((isUrgent(task.dueDate) ? (<AlertTriangle className={"w-4 h-4 text-yellow-500 flex-shrink-0"} />) : null))}
{isUrgent(task.dueDate) ? (<AlertTriangle className={"w-4 h-4 text-yellow-500 flex-shrink-0"} />) : null}</div>
<div className={"flex justify-between items-center mb-3"}><Badge className={"text-xs"} variant={getPriorityVariant(task.priority)}>{getPriorityLabel(task.priority)}</Badge>
<span className={"text-xs text-muted-foreground"}>{task.assigneeName}</span></div>
<div className={"w-full bg-gray-200 rounded-full h-2 mb-3"}><div className={"bg-blue-500 h-2 rounded-full transition-all"} style={[{ width: `${task.progress}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={cn("text-xs", {
                  'text-red-500': isOverdue(task.dueDate, task.status),
                  'text-yellow-500': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'text-muted-foreground': !isOverdue(task.dueDate, task.status) && !isUrgent(task.dueDate)
                })}> 截止：
{formatDate(task.dueDate)}</div></div>))}</div></div>
<div className={"flex-1 min-w-[300px] bg-muted rounded-lg p-4"} onDragOver={handleDragOver} onDrop={(e) => { handleDrop(e, 'completed') }}><div className={"flex justify-between items-center mb-4 pb-3 border-b-2 border-green-500"}><h3 className={"text-base font-semibold"}>已完成</h3>
<Badge variant={"secondary"}>{completedTasks.value?.length}</Badge></div>
<div className={"flex flex-col gap-3"}>{(completedTasks.value)?.map((task) => (<div className={"bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md opacity-80"} key={task.id} draggable={"true"} onDragStart={(e) => { handleDragStart(e, task) }} onClick={(e) => { viewDetail(task) }}><div className={"font-semibold text-sm mb-3 line-through text-muted-foreground"}>{task.title}</div>
<div className={"flex justify-between items-center mb-3"}><Badge className={"text-xs"} variant={"secondary"}>已完成</Badge>
<span className={"text-xs text-muted-foreground"}>{task.assigneeName}</span></div>
<div className={"text-xs text-muted-foreground"}> 完成：
{formatDate(task.completedAt || task.dueDate)}</div></div>))}</div></div></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
