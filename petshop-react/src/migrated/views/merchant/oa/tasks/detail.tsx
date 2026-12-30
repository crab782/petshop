// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/tasks/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Check, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Task, TaskLog } from '@/api/oa'
import { getTaskById, updateTaskProgress, completeTask, getTaskLogs } from '@/api/oa'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)

const task = ref<Task | null>(null)
const logs = ref<TaskLog[]>([])
const progress = ref(0)

const getTaskDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('任务 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    task.value = await getTaskById(Number(id))
    progress.value = task.value.progress
  } catch (error) {
    console.error('获取任务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const getLogs = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    logs.value = await getTaskLogs(Number(id))
  } catch (error) {
    console.error('获取任务日志失败:', error)
  }
}

const updateProgress = async () => {
  if (!task.value) return
  
  submitting.value = true
  try {
    await updateTaskProgress(task.value.id, progress.value)
    toast.success('更新成功')
    if (task.value) {
      task.value.progress = progress.value
    }
    getLogs()
  } catch (error) {
    console.error('更新进度失败:', error)
  } finally {
    submitting.value = false
  }
}

const complete = async () => {
  if (!task.value) return
  
  submitting.value = true
  try {
    await completeTask(task.value.id)
    toast.success('任务已完成')
    getTaskDetail()
    getLogs()
  } catch (error) {
    console.error('完成任务失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const getPriorityInfo = (priority: string) => {
  const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    low: { label: '低', variant: 'outline' },
    medium: { label: '中', variant: 'default' },
    high: { label: '高', variant: 'destructive' },
    urgent: { label: '紧急', variant: 'destructive' }
  }
  return priorityMap[priority] || { label: priority, variant: 'default' }
}

const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

const isOverdue = task.value && task.value.status !== 'completed' && new Date(task.value.dueDate) < new Date()
const isUrgent = task.value && task.value.status !== 'completed' && !isOverdue && (() => {
  const now = new Date()
  const due = new Date(task.value.dueDate)
  const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  return diff <= 3 && diff > 0
})()

const efficiencyMetrics = task.value ? {
  totalDays: Math.floor((new Date().getTime() - new Date(task.value.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
  progressRate: task.value.progress > 0 ? (task.value.progress / Math.max(1, Math.floor((new Date().getTime() - new Date(task.value.createdAt).getTime()) / (1000 * 60 * 60 * 24)))).toFixed(1) : '0',
  expectedDailyProgress: task.value.dueDate ? (100 / Math.max(1, Math.floor((new Date(task.value.dueDate).getTime() - new Date(task.value.createdAt).getTime()) / (1000 * 60 * 60 * 24)))).toFixed(1) : '0',
} : null

const remainingDays = task.value ? Math.floor((new Date(task.value.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0

onMounted(() => {
  getTaskDetail()
  getLogs()
})

    return { __jsx: () => (
<div className={"vs-vxc2g task-detail max-w-4xl mx-auto"}><Card loading={loading.value}><CardHeader ><div className={"flex items-center gap-4"}><Button className={"flex items-center gap-2"} variant={"ghost"} onClick={goBack}><ArrowLeft className={"w-4 h-4"} />
 返回 </Button>
<h2 className={"text-xl font-semibold flex-1"}>任务详情</h2></div></CardHeader>
{task.value ? (<CardContent className={"space-y-8"}><div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>任务信息</CardTitle>
<div className={"rounded-lg border overflow-hidden"}><div className={"grid grid-cols-2"}><div className={"flex border-b border-r p-3 bg-muted/50"}><span className={"font-medium w-24"}>任务 ID</span>
<span >{task.value?.id}</span></div>
<div className={"flex border-b p-3 bg-muted/50"}><span className={"font-medium w-24"}>任务状态</span>
<Badge variant={"outline"}>{getStatusName(task.value?.status)}</Badge></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>任务标题</span>
<span className={"flex-1"}>{task.value?.title}</span></div>
<div className={"flex border-b border-r p-3 col-span-2"}><span className={"font-medium w-24"}>任务描述</span>
<span className={"flex-1"}>{task.value?.description || '无'}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>负责人</span>
<span >{task.value?.assigneeName}</span></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>创建人</span>
<span >{task.value?.creatorName}</span></div>
<div className={"flex border-b border-r p-3"}><span className={"font-medium w-24"}>优先级</span>
<Badge variant={getPriorityInfo(task.value?.priority).variant}>{getPriorityInfo(task.value?.priority).label}</Badge></div>
<div className={"flex border-b p-3"}><span className={"font-medium w-24"}>进度</span>
<div className={"w-full bg-gray-200 rounded-full h-2.5"}><div className={cn("h-2.5 rounded-full transition-all", task.value?.status === 'completed' ? 'bg-green-500' : 'bg-blue-500')} style={[{ width: `${task.progress}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div></div>
<div className={"flex border-r p-3"}><span className={"font-medium w-24"}>截止时间</span>
<span className={cn("", { 'text-red-500': isOverdue, 'text-yellow-500': isUrgent })}>{formatDate(task.value?.dueDate)}</span>
{isOverdue ? (<Badge className={"ml-2 text-xs"} variant={"destructive"}>已超期</Badge>) : ((isUrgent ? (<Badge className={"ml-2 text-xs"} variant={"default"}>即将超期</Badge>) : null))}
{isUrgent ? (<Badge className={"ml-2 text-xs"} variant={"default"}>即将超期</Badge>) : null}</div>
<div className={"flex p-3"}><span className={"font-medium w-24"}>创建时间</span>
<span >{formatDate(task.value?.createdAt)}</span></div></div></div></div>
{efficiencyMetrics ? (<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>效率分析</CardTitle>
<div className={"grid grid-cols-4 gap-4"}><Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-sm text-muted-foreground mb-2"}>已进行天数</div>
<div className={"text-2xl font-bold"}>{efficiencyMetrics.totalDays}
天</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-sm text-muted-foreground mb-2"}>实际日均进度</div>
<div className={"text-2xl font-bold"}>{efficiencyMetrics.progressRate}
%</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-sm text-muted-foreground mb-2"}>预期日均进度</div>
<div className={"text-2xl font-bold"}>{efficiencyMetrics.expectedDailyProgress}
%</div></CardContent></Card>
<Card className={"text-center"}><CardContent className={"pt-6"}><div className={"text-sm text-muted-foreground mb-2"}>剩余天数</div>
<div className={cn("text-2xl font-bold", remainingDays <= 3 ? 'text-red-500' : 'text-green-500')}>{remainingDays > 0 ? remainingDays + '天' : '已到期'}</div></CardContent></Card></div></div>) : null}
{task.value?.status !== 'completed' && task.value?.status !== 'cancelled' ? (<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>更新进度</CardTitle>
<div className={"flex items-center gap-5 p-5 bg-muted rounded-lg"}><input className={"flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"} type={"range"} value={progress.value ?? ''} onChange={(e) => { progress.value = e.target.value }} min={"0"} max={"100"} step={"5"} />
<span className={"text-sm font-medium w-12 text-center"}>{progress.value}
%</span>
<Button className={"flex items-center gap-2"} onClick={updateProgress} loading={submitting.value}><RefreshCw className={"w-4 h-4"} />
 更新 </Button>
{progress.value === 100 ? (<Button className={"flex items-center gap-2"} variant={"secondary"} onClick={complete} loading={submitting.value}><Check className={"w-4 h-4"} />
 完成任务 </Button>) : null}</div></div>) : null}
<div ><CardTitle className={"text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3"}>任务日志</CardTitle>
{logs.value?.length > 0 ? (<div className={"space-y-4"}>{(logs.value)?.map((log) => (<div className={"border-l-2 border-muted pl-4 pb-4 relative"} key={log.id}><div className={"absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-blue-500"} />
<div className={"rounded-lg border p-4 ml-2"}><h4 className={"font-medium"}>{log.operatorName}</h4>
<p className={"text-sm text-muted-foreground mt-1"}>{log.action}</p>
{log.content ? (<p className={"text-sm mt-1"}>{log.content}</p>) : null}</div>
<div className={"text-xs text-muted-foreground mt-1"}>{formatDate(log.createdAt)}</div></div>))}</div>) : (<div className={"text-center text-muted-foreground py-8"}>暂无日志记录</div>)}
null</div></CardContent>) : null}</Card></div>
    ) }
  })
  return __vm.__jsx()
}
