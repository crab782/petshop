<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getTaskList,
  deleteTask,
  assignTask,
  batchAssign,
  batchComplete,
  type Task,
  type TaskStatus,
  type TaskPriority
} from '@/api/admin/oa/task'
import { Plus, Edit, Delete, Search, Refresh, View, User, Check } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const taskList = ref<Task[]>([])
const searchQuery = ref('')
const filterStatus = ref('')
const filterPriority = ref('')
const filterType = ref('')
const dateRange = ref<[string, string] | null>(null)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const selectedTasks = ref<Task[]>([])

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'todo', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'pending_review', label: '待审核' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'paused', label: '已暂停' }
]

const priorityOptions = [
  { value: '', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'urgent', label: '紧急' }
]

const typeOptions = [
  { value: '', label: '全部' },
  { value: 'daily', label: '日常工作' },
  { value: 'project', label: '项目任务' },
  { value: 'temporary', label: '临时任务' },
  { value: 'meeting', label: '会议任务' },
  { value: 'document', label: '文档任务' },
  { value: 'other', label: '其他' }
]

const filteredList = ref<Task[]>([])

const handleSearch = () => {
  let result = taskList.value
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(task =>
      task.title.toLowerCase().includes(query) ||
      task.assigneeName.toLowerCase().includes(query) ||
      task.creatorName.toLowerCase().includes(query)
    )
  }
  if (filterStatus.value) {
    result = result.filter(task => task.status === filterStatus.value)
  }
  if (filterPriority.value) {
    result = result.filter(task => task.priority === filterPriority.value)
  }
  if (filterType.value) {
    result = result.filter(task => task.type === filterType.value)
  }
  if (dateRange.value && dateRange.value.length === 2) {
    const start = new Date(dateRange.value[0]).getTime()
    const end = new Date(dateRange.value[1]).getTime()
    result = result.filter(task => {
      const taskDate = new Date(task.createdAt).getTime()
      return taskDate >= start && taskDate <= end
    })
  }
  filteredList.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  filterStatus.value = ''
  filterPriority.value = ''
  filterType.value = ''
  dateRange.value = null
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const handleSelectionChange = (selection: Task[]) => {
  selectedTasks.value = selection
}

const loadTasks = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    if (filterPriority.value) {
      params.priority = filterPriority.value
    }
    if (filterType.value) {
      params.type = filterType.value
    }
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0]
      params.endDate = dateRange.value[1]
    }
    const response = await getTaskList(params)
    taskList.value = response.data || []
    filteredList.value = taskList.value
    pagination.value.total = response.total || taskList.value.length
  } catch (error) {
    ElMessage.error('加载任务列表失败')
    console.error('Error loading tasks:', error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = (row: Task) => {
  router.push({
    path: '/admin/oa/task/detail',
    query: { id: row.id }
  })
}

const handleCreateTask = () => {
  router.push('/admin/oa/task/create')
}

const handleDelete = async (row: Task) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务 "${row.title}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteTask(row.id)
    ElMessage.success('删除成功')
    loadTasks()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting task:', error)
    }
  }
}

const handleAssign = async (row: Task) => {
  const { value: assigneeId } = await ElMessageBox.prompt(
    '请输入执行人 ID',
    '分配任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^\d+$/,
      inputErrorMessage: '请输入有效的 ID',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!assigneeId) return

  try {
    await assignTask(row.id, parseInt(assigneeId))
    ElMessage.success('分配成功')
    loadTasks()
  } catch (error) {
    ElMessage.error('分配失败')
    console.error('Error assigning task:', error)
  }
}

const handleBatchAssign = async () => {
  if (selectedTasks.value.length === 0) {
    ElMessage.warning('请先选择要分配的任务')
    return
  }

  const { value: assigneeId } = await ElMessageBox.prompt(
    '请输入执行人 ID',
    '批量分配任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /^\d+$/,
      inputErrorMessage: '请输入有效的 ID',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!assigneeId) return

  try {
    await ElMessageBox.confirm(
      `确定要将选中的 ${selectedTasks.value.length} 个任务分配给执行人吗？`,
      '批量分配确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedTasks.value.map(t => t.id)
    await batchAssign(ids, parseInt(assigneeId))
    ElMessage.success('批量分配成功')
    loadTasks()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量分配失败')
      console.error('Error batch assigning tasks:', error)
    }
  }
}

const handleBatchComplete = async () => {
  if (selectedTasks.value.length === 0) {
    ElMessage.warning('请先选择要完成的任务')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要将选中的 ${selectedTasks.value.length} 个任务标记为完成吗？`,
      '批量完成确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const ids = selectedTasks.value.map(t => t.id)
    await batchComplete(ids)
    ElMessage.success('批量完成成功')
    loadTasks()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量完成失败')
      console.error('Error batch completing tasks:', error)
    }
  }
}

const getStatusLabel = (status: TaskStatus) => {
  const map: Record<TaskStatus, string> = {
    todo: '待处理',
    in_progress: '进行中',
    pending_review: '待审核',
    completed: '已完成',
    cancelled: '已取消',
    paused: '已暂停'
  }
  return map[status] || status
}

const getStatusClass = (status: TaskStatus) => {
  const map: Record<TaskStatus, string> = {
    todo: 'status-todo',
    in_progress: 'status-in-progress',
    pending_review: 'status-pending',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
    paused: 'status-paused'
  }
  return map[status] || ''
}

const getPriorityLabel = (priority: TaskPriority) => {
  const map: Record<TaskPriority, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityClass = (priority: TaskPriority) => {
  const map: Record<TaskPriority, string> = {
    low: 'priority-low',
    medium: 'priority-medium',
    high: 'priority-high',
    urgent: 'priority-urgent'
  }
  return map[priority] || ''
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    daily: '日常工作',
    project: '项目任务',
    temporary: '临时任务',
    meeting: '会议任务',
    document: '文档任务',
    other: '其他'
  }
  return map[type] || type
}

const formatDateTime = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (date: string) => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

onMounted(() => {
  loadTasks()
})
</script>

<template>
  <div class="task-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>任务管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入任务标题/执行人/创建人"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="任务状态">
          <el-select
            v-model="filterStatus"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select
            v-model="filterPriority"
            placeholder="请选择"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="item in priorityOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="任务类型">
          <el-select
            v-model="filterType"
            placeholder="请选择"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="toolbar">
        <el-button type="primary" :icon="Plus" @click="handleCreateTask">
          创建任务
        </el-button>
        <div class="batch-actions">
          <el-button
            type="primary"
            size="small"
            :icon="User"
            :disabled="selectedTasks.length === 0"
            @click="handleBatchAssign"
          >
            批量分配
          </el-button>
          <el-button
            type="success"
            size="small"
            :icon="Check"
            :disabled="selectedTasks.length === 0"
            @click="handleBatchComplete"
          >
            批量完成
          </el-button>
        </div>
      </div>

      <el-table
        :data="filteredList.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="任务 ID" width="80" />
        <el-table-column prop="title" label="任务标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ getTypeLabel(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <span :class="['priority-tag', getPriorityClass(row.priority)]">
              {{ getPriorityLabel(row.priority) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="assigneeName" label="执行人" width="120" />
        <el-table-column prop="dueDate" label="截止日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :stroke-width="12" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', getStatusClass(row.status)]">
              {{ getStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="User"
              @click="handleAssign(row)"
              v-if="!row.assigneeId || row.status === 'todo'"
            >
              分配
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
              v-if="row.status === 'todo' || row.status === 'cancelled'"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.task-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.toolbar {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.batch-actions {
  display: flex;
  gap: 8px;
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.status-todo {
  background-color: #f4f4f5;
  color: #909399;
}

.status-in-progress {
  background-color: #ecf5ff;
  color: #409eff;
}

.status-pending {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.status-completed {
  background-color: #e1f3d8;
  color: #67c23a;
}

.status-cancelled {
  background-color: #fef0f0;
  color: #f56c6c;
}

.status-paused {
  background-color: #ebeef5;
  color: #606266;
}

.priority-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.priority-low {
  background-color: #f4f4f5;
  color: #909399;
}

.priority-medium {
  background-color: #ecf5ff;
  color: #409eff;
}

.priority-high {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.priority-urgent {
  background-color: #fef0f0;
  color: #f56c6c;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

@media (max-width: 768px) {
  .toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .batch-actions {
    width: 100%;
  }
}
</style>
