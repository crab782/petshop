<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getMyTask,
  updateProgress,
  completeTask,
  type Task,
  type TaskStatus
} from '@/api/admin/oa/task'
import { View, Check, Clock } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const taskList = ref<Task[]>([])

const filterStatus = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const showProgressSlider = ref(false)
const currentTaskId = ref<number | null>(null)
const progressValue = ref(0)

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'todo', label: '待处理' },
  { value: 'in_progress', label: '进行中' },
  { value: 'pending_review', label: '待审核' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
  { value: 'paused', label: '已暂停' }
]

const filteredList = ref<Task[]>([])

const handleSearch = () => {
  let result = taskList.value
  if (filterStatus.value) {
    result = result.filter(task => task.status === filterStatus.value)
  }
  filteredList.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  filterStatus.value = ''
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

const loadMyTasks = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const response = await getMyTask(params)
    taskList.value = response.data || []
    filteredList.value = taskList.value
    pagination.value.total = response.total || taskList.value.length
  } catch (error) {
    ElMessage.error('加载我的任务列表失败')
    console.error('Error loading my tasks:', error)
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

const handleUpdateProgress = (row: Task) => {
  currentTaskId.value = row.id
  progressValue.value = row.progress
  showProgressSlider.value = true
}

const confirmProgressUpdate = async () => {
  if (!currentTaskId.value) return

  submitLoading.value = true
  try {
    await updateProgress(currentTaskId.value, progressValue.value)
    ElMessage.success('进度更新成功')
    showProgressSlider.value = false
    currentTaskId.value = null
    await loadMyTasks()
  } catch (error) {
    ElMessage.error('进度更新失败')
    console.error('Error updating progress:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleCompleteTask = async (row: Task) => {
  submitLoading.value = true
  try {
    await completeTask(row.id)
    ElMessage.success('任务已完成')
    await loadMyTasks()
  } catch (error) {
    ElMessage.error('完成任务失败')
    console.error('Error completing task:', error)
  } finally {
    submitLoading.value = false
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

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityClass = (priority: string) => {
  const map: Record<string, string> = {
    low: 'priority-low',
    medium: 'priority-medium',
    high: 'priority-high',
    urgent: 'priority-urgent'
  }
  return map[priority] || ''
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

const isOverdue = (task: Task) => {
  if (task.status === 'completed' || task.status === 'cancelled') {
    return false
  }
  const now = new Date().getTime()
  const dueDate = new Date(task.dueDate).getTime()
  return now > dueDate
}

const statistics = ref({
  total: 0,
  todo: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0
})

const updateStatistics = () => {
  statistics.value.total = taskList.value.length
  statistics.value.todo = taskList.value.filter(t => t.status === 'todo').length
  statistics.value.inProgress = taskList.value.filter(t => t.status === 'in_progress').length
  statistics.value.completed = taskList.value.filter(t => t.status === 'completed').length
  statistics.value.overdue = taskList.value.filter(t => isOverdue(t)).length
}

onMounted(() => {
  loadMyTasks()
})
</script>

<template>
  <div class="my-tasks">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>我的任务</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="statistics-card">
      <div class="statistics-container">
        <div class="stat-item">
          <div class="stat-value">{{ statistics.total }}</div>
          <div class="stat-label">总任务数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value todo">{{ statistics.todo }}</div>
          <div class="stat-label">待处理</div>
        </div>
        <div class="stat-item">
          <div class="stat-value in-progress">{{ statistics.inProgress }}</div>
          <div class="stat-label">进行中</div>
        </div>
        <div class="stat-item">
          <div class="stat-value completed">{{ statistics.completed }}</div>
          <div class="stat-label">已完成</div>
        </div>
        <div class="stat-item">
          <div class="stat-value overdue">{{ statistics.overdue }}</div>
          <div class="stat-label">已逾期</div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="filter-card">
      <el-form :inline="true" class="filter-form">
        <el-form-item label="任务状态">
          <el-select
            v-model="filterStatus"
            placeholder="请选择"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="filteredList.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="任务 ID" width="80" />
        <el-table-column prop="title" label="任务标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <span :class="['priority-tag', getPriorityClass(row.priority)]">
              {{ getPriorityLabel(row.priority) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="截止日期" width="120">
          <template #default="{ row }">
            <span :class="{ 'overdue-text': isOverdue(row) }">
              {{ formatDate(row.dueDate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :stroke-width="12"
              :color="row.progress === 100 ? '#67c23a' : '#409eff'"
            />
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
              v-if="row.status === 'in_progress' || row.status === 'todo'"
              type="success"
              size="small"
              :icon="Check"
              @click="handleCompleteTask(row)"
            >
              完成
            </el-button>
            <el-button
              v-if="row.status !== 'completed' && row.status !== 'cancelled'"
              type="primary"
              size="small"
              :icon="Clock"
              @click="handleUpdateProgress(row)"
            >
              进度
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

    <el-dialog
      v-model="showProgressSlider"
      title="更新任务进度"
      width="400px"
    >
      <div class="progress-dialog-content">
        <p class="dialog-hint">请拖动滑块调整任务进度：</p>
        <el-slider
          v-model="progressValue"
          :min="0"
          :max="100"
          :step="5"
          show-input
        />
        <div class="progress-preview">
          <el-progress
            :percentage="progressValue"
            :stroke-width="16"
          />
        </div>
      </div>
      <template #footer>
        <el-button @click="showProgressSlider = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="confirmProgressUpdate">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.my-tasks {
  padding: 0;
}

.statistics-card {
  margin-top: 20px;
}

.statistics-container {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: 20px;
  padding: 20px 0;
}

.stat-item {
  text-align: center;
  min-width: 120px;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-value.todo {
  color: #909399;
}

.stat-value.in-progress {
  color: #409eff;
}

.stat-value.completed {
  color: #67c23a;
}

.stat-value.overdue {
  color: #f56c6c;
}

.stat-label {
  font-size: 14px;
  color: #606266;
}

.filter-card {
  margin-top: 20px;
}

.filter-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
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

.overdue-text {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.progress-dialog-content {
  padding: 20px 0;
}

.dialog-hint {
  margin-bottom: 24px;
  color: #606266;
  font-size: 14px;
}

.progress-preview {
  margin-top: 24px;
}
</style>
