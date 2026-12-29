// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/tasks/kanban.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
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
const router = getRouter()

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
<CardContent ><div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
