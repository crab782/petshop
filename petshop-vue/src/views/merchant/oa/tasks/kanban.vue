<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, AlertTriangle } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Task } from '@/api/oa'
import { getTasks, updateTask } from '@/api/oa'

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
</script>

<template>
  <div class="task-kanban">
    <Card>
      <CardHeader>
        <div class="flex flex-wrap items-center gap-4">
          <Button variant="ghost" @click="goBack" class="flex items-center gap-2">
            <ArrowLeft class="w-4 h-4" />
            返回
          </Button>
          <h2 class="text-xl font-semibold flex-1">任务看板</h2>
          <div class="flex gap-2">
            <Badge variant="outline">总计：{{ stats.total }}</Badge>
            <Badge variant="destructive">超期：{{ stats.overdue }}</Badge>
          </div>
          <Button @click="router.push('/merchant/oa/tasks/create')" class="flex items-center gap-2">
            <Plus class="w-4 h-4" />
            创建任务
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else class="flex gap-5 overflow-x-auto min-h-[600px]">
          <div class="flex-1 min-w-[300px] bg-muted rounded-lg p-4" @dragover="handleDragOver" @drop="handleDrop($event, 'todo')">
            <div class="flex justify-between items-center mb-4 pb-3 border-b-2 border-gray-400">
              <h3 class="text-base font-semibold">待处理</h3>
              <Badge variant="outline">{{ todoTasks.length }}</Badge>
            </div>
            <div class="flex flex-col gap-3">
              <div
                v-for="task in todoTasks"
                :key="task.id"
                class="bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 border-l-[3px] border-l-transparent"
                :class="{
                  'border-l-yellow-500 bg-yellow-50': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'border-l-red-500 bg-red-50': isOverdue(task.dueDate, task.status)
                }"
                draggable="true"
                @dragstart="handleDragStart($event, task)"
                @click="viewDetail(task)"
              >
                <div class="flex justify-between items-start gap-2 mb-3">
                  <div class="font-semibold text-sm flex-1">{{ task.title }}</div>
                  <AlertTriangle v-if="isOverdue(task.dueDate, task.status)" class="w-4 h-4 text-red-500 flex-shrink-0" />
                  <AlertTriangle v-else-if="isUrgent(task.dueDate)" class="w-4 h-4 text-yellow-500 flex-shrink-0" />
                </div>
                <div class="flex justify-between items-center mb-3">
                  <Badge :variant="getPriorityVariant(task.priority)" class="text-xs">
                    {{ getPriorityLabel(task.priority) }}
                  </Badge>
                  <span class="text-xs text-muted-foreground">{{ task.assigneeName }}</span>
                </div>
                <div class="text-xs" :class="{
                  'text-red-500': isOverdue(task.dueDate, task.status),
                  'text-yellow-500': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'text-muted-foreground': !isOverdue(task.dueDate, task.status) && !isUrgent(task.dueDate)
                }">
                  截止：{{ formatDate(task.dueDate) }}
                </div>
              </div>
            </div>
          </div>

          <div class="flex-1 min-w-[300px] bg-muted rounded-lg p-4" @dragover="handleDragOver" @drop="handleDrop($event, 'in_progress')">
            <div class="flex justify-between items-center mb-4 pb-3 border-b-2 border-blue-500">
              <h3 class="text-base font-semibold">进行中</h3>
              <Badge variant="default">{{ inProgressTasks.length }}</Badge>
            </div>
            <div class="flex flex-col gap-3">
              <div
                v-for="task in inProgressTasks"
                :key="task.id"
                class="bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 border-l-[3px] border-l-transparent"
                :class="{
                  'border-l-yellow-500 bg-yellow-50': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'border-l-red-500 bg-red-50': isOverdue(task.dueDate, task.status)
                }"
                draggable="true"
                @dragstart="handleDragStart($event, task)"
                @click="viewDetail(task)"
              >
                <div class="flex justify-between items-start gap-2 mb-3">
                  <div class="font-semibold text-sm flex-1">{{ task.title }}</div>
                  <AlertTriangle v-if="isOverdue(task.dueDate, task.status)" class="w-4 h-4 text-red-500 flex-shrink-0" />
                  <AlertTriangle v-else-if="isUrgent(task.dueDate)" class="w-4 h-4 text-yellow-500 flex-shrink-0" />
                </div>
                <div class="flex justify-between items-center mb-3">
                  <Badge :variant="getPriorityVariant(task.priority)" class="text-xs">
                    {{ getPriorityLabel(task.priority) }}
                  </Badge>
                  <span class="text-xs text-muted-foreground">{{ task.assigneeName }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div class="bg-blue-500 h-2 rounded-full transition-all" :style="{ width: `${task.progress}%` }"></div>
                </div>
                <div class="text-xs" :class="{
                  'text-red-500': isOverdue(task.dueDate, task.status),
                  'text-yellow-500': isUrgent(task.dueDate) && !isOverdue(task.dueDate, task.status),
                  'text-muted-foreground': !isOverdue(task.dueDate, task.status) && !isUrgent(task.dueDate)
                }">
                  截止：{{ formatDate(task.dueDate) }}
                </div>
              </div>
            </div>
          </div>

          <div class="flex-1 min-w-[300px] bg-muted rounded-lg p-4" @dragover="handleDragOver" @drop="handleDrop($event, 'completed')">
            <div class="flex justify-between items-center mb-4 pb-3 border-b-2 border-green-500">
              <h3 class="text-base font-semibold">已完成</h3>
              <Badge variant="secondary">{{ completedTasks.length }}</Badge>
            </div>
            <div class="flex flex-col gap-3">
              <div
                v-for="task in completedTasks"
                :key="task.id"
                class="bg-background rounded-md p-4 cursor-pointer transition-all hover:shadow-md opacity-80"
                draggable="true"
                @dragstart="handleDragStart($event, task)"
                @click="viewDetail(task)"
              >
                <div class="font-semibold text-sm mb-3 line-through text-muted-foreground">{{ task.title }}</div>
                <div class="flex justify-between items-center mb-3">
                  <Badge variant="secondary" class="text-xs">已完成</Badge>
                  <span class="text-xs text-muted-foreground">{{ task.assigneeName }}</span>
                </div>
                <div class="text-xs text-muted-foreground">
                  完成：{{ formatDate(task.completedAt || task.dueDate) }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
