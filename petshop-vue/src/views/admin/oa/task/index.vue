<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { toast } from 'sonner'
import {
  getTaskList,
  deleteTask,
  completeTask,
  getTaskStats,
  batchAssign,
  type Task,
  type TaskStats
} from '@/api/admin/oa/task'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Check,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Calendar,
  User,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Home,
  ChevronRight as ChevronRightIcon
} from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Avatar from '@/components/ui/avatar/Avatar.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import Label from '@/components/ui/label/Label.vue'

const router = useRouter()

const loading = ref(false)
const statsLoading = ref(false)
const searchForm = reactive({
  title: '',
  assignee: '',
  priority: '',
  status: '',
  startDateStart: '',
  startDateEnd: '',
  dueDateStart: '',
  dueDateEnd: ''
})

const tableData = ref<Task[]>([])
const statistics = ref<TaskStats | null>(null)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref<Task[]>([])
const assignDialogVisible = ref(false)
const assignForm = reactive({
  assigneeId: 0,
  assigneeName: ''
})
const assignLoading = ref(false)

const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const statusOptions = [
  { value: 'pending', label: '待开始' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'overdue', label: '已逾期' }
]

const priorityMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', text: string }> = {
  low: { variant: 'outline', text: '低' },
  medium: { variant: 'secondary', text: '中' },
  high: { variant: 'destructive', text: '高' },
  urgent: { variant: 'destructive', text: '紧急' }
}

const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', text: string }> = {
  pending: { variant: 'outline', text: '待开始' },
  in_progress: { variant: 'default', text: '进行中' },
  completed: { variant: 'secondary', text: '已完成' },
  overdue: { variant: 'destructive', text: '已逾期' }
}

const assigneeOptions = ref([
  { id: 1, name: '张三', department: '技术部' },
  { id: 2, name: '李四', department: '运营部' },
  { id: 3, name: '王五', department: '销售部' },
  { id: 4, name: '赵六', department: '财务部' },
  { id: 5, name: '钱七', department: '人力资源部' }
])

const confirmDialogVisible = ref(false)
const confirmDialogConfig = ref<{
  title: string
  message: string
  type: 'complete' | 'delete'
  row: Task | null
  onConfirm: () => Promise<void>
} | null>(null)

const loadStatistics = async () => {
  statsLoading.value = true
  try {
    const data = await getTaskStats()
    statistics.value = data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  } finally {
    statsLoading.value = false
  }
}

const loadTableData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.title || undefined,
      status: searchForm.status || undefined,
      priority: searchForm.priority || undefined,
      assigneeId: searchForm.assignee ? parseInt(searchForm.assignee) : undefined,
      startDate: searchForm.startDateStart ? `${searchForm.startDateStart},${searchForm.startDateEnd || ''}` : undefined,
      endDate: searchForm.dueDateStart ? `${searchForm.dueDateStart},${searchForm.dueDateEnd || ''}` : undefined
    }
    const response = await getTaskList(params)
    tableData.value = response.data || []
    pagination.value.total = response.total || 0
  } catch (error) {
    toast.error('加载任务列表失败')
    console.error('加载任务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.current = 1
  loadTableData()
}

const handleReset = () => {
  searchForm.title = ''
  searchForm.assignee = ''
  searchForm.priority = ''
  searchForm.status = ''
  searchForm.startDateStart = ''
  searchForm.startDateEnd = ''
  searchForm.dueDateStart = ''
  searchForm.dueDateEnd = ''
  pagination.value.current = 1
  loadTableData()
}

const handleRefresh = () => {
  loadTableData()
  loadStatistics()
}

const handleAdd = () => {
  router.push('/admin/oa/task/create')
}

const handleView = (row: Task) => {
  router.push({
    path: '/admin/oa/task/detail',
    query: { id: row.id }
  })
}

const handleEdit = (row: Task) => {
  router.push({
    path: '/admin/oa/task/edit',
    query: { id: row.id }
  })
}

const handleDelete = (row: Task) => {
  confirmDialogConfig.value = {
    title: '删除确认',
    message: `确定要删除任务「${row.title}」吗？`,
    type: 'delete',
    row: row,
    onConfirm: async () => {
      await deleteTask(row.id)
      toast.success('删除成功')
      loadTableData()
      loadStatistics()
    }
  }
  confirmDialogVisible.value = true
}

const handleComplete = (row: Task) => {
  confirmDialogConfig.value = {
    title: '完成确认',
    message: `确定要完成任务「${row.title}」吗？`,
    type: 'complete',
    row: row,
    onConfirm: async () => {
      await completeTask(row.id)
      toast.success('任务已完成')
      loadTableData()
      loadStatistics()
    }
  }
  confirmDialogVisible.value = true
}

const handleConfirm = async () => {
  if (!confirmDialogConfig.value) return
  
  try {
    await confirmDialogConfig.value.onConfirm()
    confirmDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
  }
}

const toggleSelection = (row: Task) => {
  const index = selectedRows.value.findIndex(item => item.id === row.id)
  if (index > -1) {
    selectedRows.value.splice(index, 1)
  } else {
    selectedRows.value.push(row)
  }
}

const toggleAllSelection = () => {
  if (selectedRows.value.length === tableData.value.length) {
    selectedRows.value = []
  } else {
    selectedRows.value = [...tableData.value]
  }
}

const isAllSelected = computed(() => {
  return tableData.value.length > 0 && selectedRows.value.length === tableData.value.length
})

const isIndeterminate = computed(() => {
  return selectedRows.value.length > 0 && selectedRows.value.length < tableData.value.length
})

const handleBatchAssign = () => {
  if (selectedRows.value.length === 0) {
    toast.warning('请先选择要分配的任务')
    return
  }
  assignForm.assigneeId = 0
  assignForm.assigneeName = ''
  assignDialogVisible.value = true
}

const confirmBatchAssign = async () => {
  if (!assignForm.assigneeId) {
    toast.warning('请选择执行人')
    return
  }
  assignLoading.value = true
  try {
    const taskIds = selectedRows.value.map(r => r.id)
    await batchAssign(taskIds, assignForm.assigneeId)
    toast.success('批量分配成功')
    assignDialogVisible.value = false
    selectedRows.value = []
    loadTableData()
    loadStatistics()
  } catch (error) {
    toast.error('分配失败')
  } finally {
    assignLoading.value = false
  }
}

const handleAssigneeChange = (val: string) => {
  const user = assigneeOptions.value.find(u => u.id === parseInt(val))
  if (user) {
    assignForm.assigneeName = user.name
  }
}

const isOverdue = (row: Task): boolean => {
  if (row.status === 'completed' || row.status === 'cancelled') {
    return false
  }
  const now = new Date().getTime()
  const dueDate = new Date(row.dueDate).getTime()
  return now > dueDate
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return date.split('T')[0]
}

const getPriorityLabel = (priority: string) => {
  return priorityMap[priority]?.text || priority
}

const getStatusLabel = (status: string) => {
  return statusMap[status]?.text || status
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadTableData()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadTableData()
}

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const statCards = computed(() => {
  if (!statistics.value) return []
  return [
    { label: '总任务数', value: statistics.value.totalTasks, icon: TrendingUp, color: 'bg-blue-500' },
    { label: '进行中', value: statistics.value.inProgressTasks, icon: Clock, color: 'bg-yellow-500' },
    { label: '已完成', value: statistics.value.completedTasks, icon: Check, color: 'bg-green-500' },
    { label: '已逾期', value: statistics.value.overdueTasks, icon: AlertTriangle, color: 'bg-red-500' }
  ]
})

onMounted(() => {
  loadStatistics()
  loadTableData()
})
</script>

<template>
  <div class="p-5 space-y-5">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground">
        <Home class="h-4 w-4" />
      </router-link>
      <ChevronRightIcon class="h-4 w-4" />
      <span>OA 管理</span>
      <ChevronRightIcon class="h-4 w-4" />
      <span class="text-foreground">任务管理</span>
    </nav>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle class="flex items-center gap-2">
            <TrendingUp class="h-5 w-5" />
            任务统计
          </CardTitle>
          <Button variant="ghost" size="sm" @click="handleRefresh">
            <RefreshCw class="h-4 w-4 mr-2" />
            刷新
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="relative" :class="{ 'opacity-50': statsLoading }">
          <div class="grid grid-cols-4 gap-5 mb-5">
            <div
              v-for="stat in statCards"
              :key="stat.label"
              class="flex items-center p-4 bg-muted/50 rounded-lg border-l-4"
              :style="{ borderLeftColor: stat.color.replace('bg-', '').replace('-500', '') }"
            >
              <div
                class="w-12 h-12 rounded-lg flex items-center justify-center mr-4"
                :class="stat.color + '/20 text-' + stat.color.replace('bg-', '').replace('-500', '-500')"
              >
                <component :is="stat.icon" class="h-6 w-6" :class="stat.color.replace('bg-', 'text-').replace('-500', '-600')" />
              </div>
              <div>
                <div class="text-2xl font-semibold">{{ stat.value }}</div>
                <div class="text-sm text-muted-foreground">{{ stat.label }}</div>
              </div>
            </div>
          </div>
          
          <div v-if="statistics" class="flex gap-10 pt-5 border-t">
            <div class="flex-1 flex items-center gap-3">
              <span class="text-sm text-muted-foreground whitespace-nowrap">完成率</span>
              <div class="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary transition-all"
                  :style="{ width: `${statistics.completionRate}%` }"
                />
              </div>
              <span class="text-base font-semibold min-w-[50px]">{{ statistics.completionRate }}%</span>
            </div>
            <div class="flex-1 flex items-center gap-3">
              <span class="text-sm text-muted-foreground whitespace-nowrap">按时完成率</span>
              <div class="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                <div
                  class="h-full bg-green-500 transition-all"
                  :style="{ width: `${statistics.onTimeRate}%` }"
                />
              </div>
              <span class="text-base font-semibold min-w-[50px]">{{ statistics.onTimeRate }}%</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <div class="flex flex-wrap items-end gap-4">
          <div class="flex flex-col space-y-2">
            <Label>任务标题</Label>
            <Input
              v-model="searchForm.title"
              placeholder="请输入标题"
              class="w-[180px]"
            />
          </div>
          
          <div class="flex flex-col space-y-2">
            <Label>负责人</Label>
            <Select v-model="searchForm.assignee">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="user in assigneeOptions" :key="user.id" :value="String(user.id)">
                  {{ user.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex flex-col space-y-2">
            <Label>优先级</Label>
            <Select v-model="searchForm.priority">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in priorityOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex flex-col space-y-2">
            <Label>状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in statusOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div class="flex gap-2">
            <Button @click="handleSearch">
              <Search class="h-4 w-4 mr-2" />
              查询
            </Button>
            <Button variant="outline" @click="handleReset">
              <RefreshCw class="h-4 w-4 mr-2" />
              重置
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <CardTitle>任务列表</CardTitle>
          <div class="flex gap-3">
            <Button
              v-if="selectedRows.length > 0"
              variant="secondary"
              @click="handleBatchAssign"
            >
              <User class="h-4 w-4 mr-2" />
              批量分配 ({{ selectedRows.length }})
            </Button>
            <Button @click="handleAdd">
              <Plus class="h-4 w-4 mr-2" />
              创建任务
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div class="rounded-md border">
          <div class="relative">
            <div v-if="loading" class="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
              <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b bg-muted/50">
                  <th class="h-12 px-4 text-left align-middle font-medium w-12">
                    <Checkbox
                      :model-value="isAllSelected"
                      :class="{ 'opacity-50': isIndeterminate }"
                      @update:model-value="toggleAllSelection"
                    />
                  </th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[70px]">ID</th>
                  <th class="h-12 px-4 text-left align-middle font-medium min-w-[200px]">任务标题</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">负责人</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[80px]">优先级</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[150px]">进度</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[200px]">起止时间</th>
                  <th class="h-12 px-4 text-left align-middle font-medium w-[200px]">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in tableData"
                  :key="row.id"
                  class="border-b transition-colors hover:bg-muted/50"
                >
                  <td class="px-4 py-3">
                    <Checkbox
                      :model-value="selectedRows.some(item => item.id === row.id)"
                      @update:model-value="toggleSelection(row)"
                    />
                  </td>
                  <td class="px-4 py-3">{{ row.id }}</td>
                  <td class="px-4 py-3 font-medium truncate max-w-[200px]" :title="row.title">{{ row.title }}</td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <Avatar class="h-7 w-7">
                        <span class="text-xs">{{ row.assigneeName?.charAt(0) }}</span>
                      </Avatar>
                      <span>{{ row.assigneeName }}</span>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <Badge :variant="priorityMap[row.priority]?.variant">
                      {{ priorityMap[row.priority]?.text }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <Badge v-if="isOverdue(row)" variant="destructive">
                      已逾期
                    </Badge>
                    <Badge v-else :variant="statusMap[row.status]?.variant">
                      {{ statusMap[row.status]?.text }}
                    </Badge>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <div class="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                        <div
                          class="h-full transition-all"
                          :class="row.status === 'completed' ? 'bg-green-500' : 'bg-primary'"
                          :style="{ width: `${row.progress}%` }"
                        />
                      </div>
                      <span class="text-xs text-muted-foreground min-w-[35px]">{{ row.progress }}%</span>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-1 text-xs">
                      <span>{{ formatDate(row.startDate) }}</span>
                      <span class="text-muted-foreground">至</span>
                      <span :class="{ 'text-red-500 font-medium': isOverdue(row) }">
                        {{ formatDate(row.dueDate) }}
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-1">
                      <Button variant="ghost" size="sm" @click="handleView(row)">
                        <Eye class="h-4 w-4 mr-1" />
                        查看
                      </Button>
                      <Button variant="ghost" size="sm" @click="handleEdit(row)">
                        <Edit class="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button
                        v-if="row.status !== 'completed' && !isOverdue(row)"
                        variant="ghost"
                        size="sm"
                        class="text-green-600 hover:text-green-700 hover:bg-green-50"
                        @click="handleComplete(row)"
                      >
                        <Check class="h-4 w-4 mr-1" />
                        完成
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        class="text-red-600 hover:text-red-700 hover:bg-red-50"
                        @click="handleDelete(row)"
                      >
                        <Trash2 class="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </td>
                </tr>
                <tr v-if="tableData.length === 0 && !loading">
                  <td colspan="9" class="h-24 text-center text-muted-foreground">
                    暂无数据
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <span>共 {{ pagination.total }} 条</span>
            <span>每页</span>
            <select
              v-model="pagination.pageSize"
              class="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              @change="handlePageSizeChange(pagination.pageSize)"
            >
              <option :value="10">10</option>
              <option :value="20">20</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
            <span>条</span>
          </div>
          
          <div class="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current === 1"
              @click="handlePageChange(1)"
            >
              <ChevronsLeft class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current === 1"
              @click="handlePageChange(pagination.current - 1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </Button>
            <span class="px-4 text-sm">
              {{ pagination.current }} / {{ totalPages || 1 }}
            </span>
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(pagination.current + 1)"
            >
              <ChevronRight class="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              :disabled="pagination.current >= totalPages"
              @click="handlePageChange(totalPages)"
            >
              <ChevronsRight class="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{{ confirmDialogConfig?.title }}</DialogTitle>
          <DialogDescription>{{ confirmDialogConfig?.message }}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirm">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="assignDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>批量分配任务</DialogTitle>
        </DialogHeader>
        <div class="py-4 space-y-4">
          <div class="space-y-2">
            <Label>执行人</Label>
            <Select @update:model-value="handleAssigneeChange">
              <SelectTrigger>
                <SelectValue placeholder="请选择执行人" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="user in assigneeOptions" :key="user.id" :value="String(user.id)">
                  {{ user.name }} ({{ user.department }})
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>任务数</Label>
            <div class="text-sm">{{ selectedRows.length }} 个任务</div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="assignDialogVisible = false">取消</Button>
          <Button :loading="assignLoading" @click="confirmBatchAssign">确定分配</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
