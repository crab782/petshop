﻿<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search, RefreshCw, Plus, Edit, Trash2, Play } from 'lucide-vue-next'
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
</script>

<template>
  <div class="task-management p-6 space-y-6">
    <nav class="text-sm text-muted-foreground mb-4">
      <RouterLink to="/admin/dashboard" class="hover:underline">首页</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-foreground">任务管理</span>
    </nav>

    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="text-lg">搜索筛选</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap items-end gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium">任务名称</label>
            <div class="relative w-[200px]">
              <Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                v-model="filterName"
                placeholder="请输入任务名称"
                class="pl-8"
                @keyup.enter="handleSearch"
              />
            </div>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">任务类型</label>
            <Select v-model="filterType">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem v-for="item in taskTypes" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">任务状态</label>
            <Select v-model="filterStatus">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部</SelectItem>
                <SelectItem value="pending">待执行</SelectItem>
                <SelectItem value="running">执行中</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="failed">失败</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button variant="outline" @click="handleRefresh">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3">
        <div class="flex items-center justify-between">
          <CardTitle class="text-lg">任务列表</CardTitle>
          <Button size="sm" @click="handleAdd">
            <Plus class="h-4 w-4 mr-2" />
            添加任务
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left w-24">任务 ID</th>
                <th class="p-3 text-left">任务名称</th>
                <th class="p-3 text-left w-32">任务类型</th>
                <th class="p-3 text-left w-48">执行时间</th>
                <th class="p-3 text-left w-24">状态</th>
                <th class="p-3 text-left">执行结果</th>
                <th class="p-3 text-left w-56">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filteredList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-sm font-medium">{{ row.name }}</td>
                <td class="p-3 text-sm">{{ taskTypes.find(t => t.value === row.type)?.label || row.type }}</td>
                <td class="p-3 text-sm">{{ formatDate(row.executeTime) }}</td>
                <td class="p-3">
                  <Badge :variant="statusMap[row.status]?.variant || 'outline'">
                    {{ statusMap[row.status]?.label || row.status }}
                  </Badge>
                </td>
                <td class="p-3 text-sm truncate max-w-[200px]">{{ row.result || '-' }}</td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button 
                      size="sm"
                      :disabled="row.status === 'running'"
                      @click="handleExecute(row)"
                    >
                      <Play class="h-3.5 w-3.5 mr-1" />
                      执行
                    </Button>
                    <Button variant="outline" size="sm" @click="handleEdit(row)">
                      <Edit class="h-3.5 w-3.5 mr-1" />
                      编辑
                    </Button>
                    <Button variant="destructive" size="sm" @click="handleDeleteConfirm(row)">
                      <Trash2 class="h-3.5 w-3.5 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="7" class="p-8 text-center text-muted-foreground">
                  暂无数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="pagination.total > 0" class="mt-4 flex items-center justify-between">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <Select v-model:model-value="pagination.pageSize" @update:model-value="handleSizeChange">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 / 页</SelectItem>
                <SelectItem value="20">20 / 页</SelectItem>
                <SelectItem value="50">50 / 页</SelectItem>
                <SelectItem value="100">100 / 页</SelectItem>
              </SelectContent>
            </Select>
            <div class="flex gap-1">
              <Button 
                variant="outline" 
                size="sm" 
                :disabled="pagination.current === 1"
                @click="handlePageChange(pagination.current - 1)"
              >
                上一页
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                :disabled="pagination.current * pagination.pageSize >= pagination.total"
                @click="handlePageChange(pagination.current + 1)"
              >
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div class="space-y-2">
            <label class="text-sm font-medium">任务名称</label>
            <Input
              v-model="formData.name"
              placeholder="请输入任务名称"
              :class="formErrors.name ? 'border-red-500' : ''"
            />
            <p v-if="formErrors.name" class="text-xs text-red-500">{{ formErrors.name }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">任务类型</label>
            <Select v-model="formData.type">
              <SelectTrigger :class="formErrors.type ? 'border-red-500' : ''">
                <SelectValue placeholder="请选择任务类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in taskTypes" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="formErrors.type" class="text-xs text-red-500">{{ formErrors.type }}</p>
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">任务描述</label>
            <textarea
              v-model="formData.description"
              placeholder="请输入任务描述"
              rows="3"
              class="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          
          <div v-if="formData.type === 'scheduled'" class="space-y-2">
            <label class="text-sm font-medium">Cron 表达式</label>
            <Input
              v-model="formData.cronExpression"
              placeholder="请输入 Cron 表达式，如 0 0 * * *"
            />
          </div>
          
          <div class="space-y-2">
            <label class="text-sm font-medium">执行时间</label>
            <Input
              v-model="formData.executeTime"
              type="datetime-local"
            />
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
