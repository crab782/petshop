<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getTaskList,
  deleteTask,
  completeTask,
  getTaskStats,
  type Task,
  type TaskStats
} from '@/api/admin/oa/task'
import {
  Search,
  Plus,
  Edit,
  Delete,
  View,
  Check,
  Refresh,
  Warning,
  DataLine,
  Calendar,
  User,
  Clock,
  TrendCharts,
  PieChart
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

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

const priorityMap: Record<string, any> = {
  low: { type: 'info', text: '低' },
  medium: { type: 'warning', text: '中' },
  high: { type: 'danger', text: '高' },
  urgent: { type: 'danger', text: '紧急' }
}

const statusMap: Record<string, any> = {
  pending: { type: 'info', text: '待开始' },
  in_progress: { type: 'primary', text: '进行中' },
  completed: { type: 'success', text: '已完成' },
  overdue: { type: 'danger', text: '已逾期' }
}

const assigneeOptions = ref([
  { id: 1, name: '张三', department: '技术部' },
  { id: 2, name: '李四', department: '运营部' },
  { id: 3, name: '王五', department: '销售部' },
  { id: 4, name: '赵六', department: '财务部' },
  { id: 5, name: '钱七', department: '人力资源部' }
])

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
    ElMessage.error('加载任务列表失败')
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

const handleDelete = async (row: Task) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除任务「${row.title}」吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await deleteTask(row.id)
    ElMessage.success('删除成功')
    loadTableData()
    loadStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleComplete = async (row: Task) => {
  try {
    await ElMessageBox.confirm(
      `确定要完成任务「${row.title}」吗？`,
      '完成确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    await completeTask(row.id)
    ElMessage.success('任务已完成')
    loadTableData()
    loadStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleSelectionChange = (rows: Task[]) => {
  selectedRows.value = rows
}

const handleBatchAssign = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要分配的任务')
    return
  }
  assignForm.assigneeId = 0
  assignForm.assigneeName = ''
  assignDialogVisible.value = true
}

const confirmBatchAssign = async () => {
  if (!assignForm.assigneeId) {
    ElMessage.warning('请选择执行人')
    return
  }
  assignLoading.value = true
  try {
    const taskIds = selectedRows.value.map(r => r.id)
    const { batchAssign } = await import('@/api/admin/oa/task')
    await batchAssign(taskIds, assignForm.assigneeId)
    ElMessage.success('批量分配成功')
    assignDialogVisible.value = false
    selectedRows.value = []
    loadTableData()
    loadStatistics()
  } catch (error) {
    ElMessage.error('分配失败')
  } finally {
    assignLoading.value = false
  }
}

const handleAssigneeChange = (val: number) => {
  const user = assigneeOptions.value.find(u => u.id === val)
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

const statCards = computed(() => {
  if (!statistics.value) return []
  return [
    { label: '总任务数', value: statistics.value.totalTasks, icon: DataLine, color: '#409eff' },
    { label: '进行中', value: statistics.value.inProgressTasks, icon: Clock, color: '#e6a23c' },
    { label: '已完成', value: statistics.value.completedTasks, icon: Check, color: '#67c23a' },
    { label: '已逾期', value: statistics.value.overdueTasks, icon: Warning, color: '#f56c6c' }
  ]
})

onMounted(() => {
  loadStatistics()
  loadTableData()
})
</script>

<template>
  <div class="task-container">
    <el-card v-loading="statsLoading" class="stats-card">
      <template #header>
        <div class="card-header">
          <span><el-icon><TrendCharts /></el-icon> 任务统计</span>
          <el-button type="primary" text @click="handleRefresh">
            <el-icon><Refresh /></el-icon> 刷新
          </el-button>
        </div>
      </template>
      <div class="stats-grid">
        <div v-for="stat in statCards" :key="stat.label" class="stat-card" :style="{ borderLeftColor: stat.color }">
          <div class="stat-icon" :style="{ backgroundColor: stat.color + '20', color: stat.color }">
            <el-icon><component :is="stat.icon" /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>
      <div v-if="statistics" class="stats-rate">
        <div class="rate-item">
          <span class="rate-label">完成率</span>
          <el-progress :percentage="statistics.completionRate" :stroke-width="10" :show-text="false" />
          <span class="rate-value">{{ statistics.completionRate }}%</span>
        </div>
        <div class="rate-item">
          <span class="rate-label">按时完成率</span>
          <el-progress :percentage="statistics.onTimeRate" :stroke-width="10" :show-text="false" status="success" />
          <span class="rate-value">{{ statistics.onTimeRate }}%</span>
        </div>
      </div>
    </el-card>

    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="90px">
        <el-form-item label="任务标题">
          <el-input v-model="searchForm.title" placeholder="请输入标题" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-select v-model="searchForm.assignee" placeholder="请选择" clearable style="width: 150px">
            <el-option v-for="user in assigneeOptions" :key="user.id" :label="user.name" :value="String(user.id)" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="请选择" clearable style="width: 120px">
            <el-option v-for="item in priorityOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 120px">
            <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始日期">
          <el-date-picker
            v-model="searchForm.startDateStart"
            type="daterange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="searchForm.dueDateStart"
            type="daterange"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            value-format="YYYY-MM-DD"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>任务列表</span>
          <div class="header-actions">
            <el-button
              v-if="selectedRows.length > 0"
              type="warning"
              :icon="User"
              @click="handleBatchAssign"
            >
              批量分配 ({{ selectedRows.length }})
            </el-button>
            <el-button type="primary" :icon="Plus" @click="handleAdd">创建任务</el-button>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="任务标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="负责人" width="100">
          <template #default="{ row }">
            <div class="assignee-cell">
              <el-avatar :size="28" :src="undefined">{{ row.assigneeName?.charAt(0) }}</el-avatar>
              <span>{{ row.assigneeName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="80">
          <template #default="{ row }">
            <el-tag :type="priorityMap[row.priority]?.type" size="small">
              {{ priorityMap[row.priority]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="isOverdue(row)" type="danger" effect="dark">已逾期</el-tag>
            <el-tag v-else :type="statusMap[row.status]?.type">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="进度" width="150">
          <template #default="{ row }">
            <el-progress
              :percentage="row.progress"
              :status="row.status === 'completed' ? 'success' : undefined"
              :stroke-width="10"
            />
          </template>
        </el-table-column>
        <el-table-column label="起止时间" width="200">
          <template #default="{ row }">
            <div class="date-cell">
              <span>{{ formatDate(row.startDate) }}</span>
              <span class="separator">至</span>
              <span :class="{ 'overdue-date': isOverdue(row) }">{{ formatDate(row.dueDate) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" :icon="View" size="small" text @click="handleView(row)">查看</el-button>
            <el-button type="primary" :icon="Edit" size="small" text @click="handleEdit(row)">编辑</el-button>
            <el-button v-if="row.status !== 'completed' && !isOverdue(row)" type="success" :icon="Check" size="small" text @click="handleComplete(row)">完成</el-button>
            <el-button type="danger" :icon="Delete" size="small" text @click="handleDelete(row)">删除</el-button>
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

    <el-dialog v-model="assignDialogVisible" title="批量分配任务" width="400px">
      <el-form label-width="80px">
        <el-form-item label="执行人">
          <el-select
            v-model="assignForm.assigneeId"
            placeholder="请选择执行人"
            style="width: 100%"
            @change="handleAssigneeChange"
          >
            <el-option v-for="user in assigneeOptions" :key="user.id" :label="`${user.name} (${user.department})`" :value="user.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="任务数">
          <span>{{ selectedRows.length }} 个任务</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="assignLoading" @click="confirmBatchAssign">确定分配</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.task-container {
  padding: 20px;
}

.stats-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border-left: 4px solid;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.stats-rate {
  display: flex;
  gap: 40px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.rate-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.rate-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
}

.rate-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  min-width: 50px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.assignee-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
}

.separator {
  color: #c0c4cc;
}

.overdue-date {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
