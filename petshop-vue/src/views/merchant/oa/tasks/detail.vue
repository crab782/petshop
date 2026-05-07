﻿﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Check, RefreshCw } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Task, TaskLog } from '@/api/oa'
import { getTaskById, updateTaskProgress, completeTask, getTaskLogs } from '@/api/oa'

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
</script>

<template>
  <div class="task-detail max-w-4xl mx-auto">
    <Card v-loading="loading">
      <CardHeader>
        <div class="flex items-center gap-4">
          <Button variant="ghost" @click="goBack" class="flex items-center gap-2">
            <ArrowLeft class="w-4 h-4" />
            返回
          </Button>
          <h2 class="text-xl font-semibold flex-1">任务详情</h2>
        </div>
      </CardHeader>
      <CardContent v-if="task" class="space-y-8">
        <div>
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">任务信息</CardTitle>
          <div class="rounded-lg border overflow-hidden">
            <div class="grid grid-cols-2">
              <div class="flex border-b border-r p-3 bg-muted/50"><span class="font-medium w-24">任务 ID</span><span>{{ task.id }}</span></div>
              <div class="flex border-b p-3 bg-muted/50"><span class="font-medium w-24">任务状态</span><Badge variant="outline">{{ getStatusName(task.status) }}</Badge></div>
              <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-24">任务标题</span><span class="flex-1">{{ task.title }}</span></div>
              <div class="flex border-b border-r p-3 col-span-2"><span class="font-medium w-24">任务描述</span><span class="flex-1">{{ task.description || '无' }}</span></div>
              <div class="flex border-b border-r p-3"><span class="font-medium w-24">负责人</span><span>{{ task.assigneeName }}</span></div>
              <div class="flex border-b p-3"><span class="font-medium w-24">创建人</span><span>{{ task.creatorName }}</span></div>
              <div class="flex border-b border-r p-3"><span class="font-medium w-24">优先级</span><Badge :variant="getPriorityInfo(task.priority).variant">{{ getPriorityInfo(task.priority).label }}</Badge></div>
              <div class="flex border-b p-3"><span class="font-medium w-24">进度</span>
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                  <div class="h-2.5 rounded-full transition-all" :class="task.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'" :style="{ width: `${task.progress}%` }"></div>
                </div>
              </div>
              <div class="flex border-r p-3"><span class="font-medium w-24">截止时间</span>
                <span :class="{ 'text-red-500': isOverdue, 'text-yellow-500': isUrgent }">{{ formatDate(task.dueDate) }}</span>
                <Badge v-if="isOverdue" variant="destructive" class="ml-2 text-xs">已超期</Badge>
                <Badge v-else-if="isUrgent" variant="default" class="ml-2 text-xs">即将超期</Badge>
              </div>
              <div class="flex p-3"><span class="font-medium w-24">创建时间</span><span>{{ formatDate(task.createdAt) }}</span></div>
            </div>
          </div>
        </div>

        <div v-if="efficiencyMetrics">
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">效率分析</CardTitle>
          <div class="grid grid-cols-4 gap-4">
            <Card class="text-center">
              <CardContent class="pt-6">
                <div class="text-sm text-muted-foreground mb-2">已进行天数</div>
                <div class="text-2xl font-bold">{{ efficiencyMetrics.totalDays }}天</div>
              </CardContent>
            </Card>
            <Card class="text-center">
              <CardContent class="pt-6">
                <div class="text-sm text-muted-foreground mb-2">实际日均进度</div>
                <div class="text-2xl font-bold">{{ efficiencyMetrics.progressRate }}%</div>
              </CardContent>
            </Card>
            <Card class="text-center">
              <CardContent class="pt-6">
                <div class="text-sm text-muted-foreground mb-2">预期日均进度</div>
                <div class="text-2xl font-bold">{{ efficiencyMetrics.expectedDailyProgress }}%</div>
              </CardContent>
            </Card>
            <Card class="text-center">
              <CardContent class="pt-6">
                <div class="text-sm text-muted-foreground mb-2">剩余天数</div>
                <div class="text-2xl font-bold" :class="remainingDays <= 3 ? 'text-red-500' : 'text-green-500'">
                  {{ remainingDays > 0 ? remainingDays + '天' : '已到期' }}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div v-if="task.status !== 'completed' && task.status !== 'cancelled'">
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">更新进度</CardTitle>
          <div class="flex items-center gap-5 p-5 bg-muted rounded-lg">
            <input type="range" v-model="progress" min="0" max="100" step="5" class="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
            <span class="text-sm font-medium w-12 text-center">{{ progress }}%</span>
            <Button @click="updateProgress" :loading="submitting" class="flex items-center gap-2">
              <RefreshCw class="w-4 h-4" />
              更新
            </Button>
            <Button v-if="progress === 100" variant="secondary" @click="complete" :loading="submitting" class="flex items-center gap-2">
              <Check class="w-4 h-4" />
              完成任务
            </Button>
          </div>
        </div>

        <div>
          <CardTitle class="text-lg font-semibold mb-4 flex items-center gap-2 border-l-4 border-blue-500 pl-3">任务日志</CardTitle>
          <div v-if="logs.length > 0" class="space-y-4">
            <div v-for="log in logs" :key="log.id" class="border-l-2 border-muted pl-4 pb-4 relative">
              <div class="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-blue-500"></div>
              <div class="rounded-lg border p-4 ml-2">
                <h4 class="font-medium">{{ log.operatorName }}</h4>
                <p class="text-sm text-muted-foreground mt-1">{{ log.action }}</p>
                <p v-if="log.content" class="text-sm mt-1">{{ log.content }}</p>
              </div>
              <div class="text-xs text-muted-foreground mt-1">{{ formatDate(log.createdAt) }}</div>
            </div>
          </div>
          <div v-else class="text-center text-muted-foreground py-8">暂无日志记录</div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
