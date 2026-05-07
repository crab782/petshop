﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, Trash2, RefreshCw, LayoutGrid, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-vue-next'
import type { Task, TaskQuery } from '@/api/oa'
import { getMyTasks, cancelTask } from '@/api/merchant/oa/task'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const router = useRouter()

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

import { computed } from 'vue'
</script>

<template>
  <div class="oa-tasks">
    <Card>
      <CardHeader class="pb-4">
        <div class="flex justify-between items-center">
          <CardTitle class="text-lg font-semibold">任务管理</CardTitle>
          <div class="flex gap-2">
            <Button variant="outline" size="icon" @click="goToKanban" title="看板视图">
              <LayoutGrid class="h-4 w-4" />
            </Button>
            <Button class="bg-primary" @click="$router.push('/merchant/oa/tasks/create')">
              <Plus class="h-4 w-4 mr-1" />
              创建任务
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">状态</label>
            <Select v-model="queryParams.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in statusOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">优先级</label>
            <Select v-model="queryParams.priority">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="option in priorityOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-gray-700">搜索</label>
            <Input
              v-model="queryParams.keyword"
              placeholder="搜索任务标题"
              class="w-[200px]"
              @keyup.enter="getTaskList"
            />
          </div>
          <div class="flex gap-2">
            <Button class="bg-primary" @click="getTaskList">
              <Search class="h-4 w-4 mr-1" />
              查询
            </Button>
            <Button variant="outline" @click="resetQuery">
              <RefreshCw class="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="taskList.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无任务数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">ID</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">任务标题</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">负责人</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">优先级</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">进度</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">截止时间</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in taskList" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.id }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.title }}</td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ row.assigneeName }}</td>
                <td class="py-3 px-4">
                  <Badge :class="getPriorityClass(row.priority)">
                    {{ getPriorityLabel(row.priority) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <Badge :class="getStatusClass(row.status)">
                    {{ getStatusLabel(row.status) }}
                  </Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <div class="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        class="h-full transition-all"
                        :class="getProgressColor(row.progress, row.status)"
                        :style="{ width: `${row.progress}%` }"
                      />
                    </div>
                    <span class="text-sm text-gray-600 w-10">{{ row.progress }}%</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.dueDate) }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="viewDetail(row)">
                      <Eye class="h-4 w-4 mr-1" />
                      详情
                    </Button>
                    <Button
                      v-if="row.status !== 'completed' && row.status !== 'cancelled'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-primary"
                      @click="handleEdit(row)"
                    >
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      v-if="row.status !== 'completed' && row.status !== 'cancelled'"
                      variant="link"
                      size="sm"
                      class="h-auto p-0 text-red-600"
                      @click="handleCancel(row)"
                    >
                      取消
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="total > 0" class="flex items-center justify-between mt-4 pt-4 border-t">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <span>共 {{ total }} 条</span>
            <span>每页</span>
            <Select :model-value="queryParams.pageSize.toString()" @update:model-value="(v) => handlePageSizeChange(Number(v))">
              <SelectTrigger class="w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
            <span>条</span>
          </div>
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === 1"
              @click="handlePageChange(queryParams.page - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-3 text-sm">
              {{ queryParams.page }} / {{ totalPages }}
            </span>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === totalPages"
              @click="handlePageChange(queryParams.page + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              class="h-8 w-8"
              :disabled="queryParams.page === totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.oa-tasks {
  padding: 0;
}
</style>
