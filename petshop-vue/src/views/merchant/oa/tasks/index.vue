<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete, Refresh, Grid, List, Download, Warning } from '@element-plus/icons-vue'
import type { Task, TaskQuery } from '@/api/oa'
import { getMyTasks, cancelTask } from '@/api/merchant/oa/task'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 任务列表数据
const taskList = ref<Task[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<TaskQuery>({
  page: 1,
  pageSize: 10,
  status: undefined,
  priority: undefined,
  assigneeId: undefined,
  keyword: undefined
})

// 视图模式：list 列表视图，kanban 看板视图
const viewMode = ref<'list' | 'kanban'>('list')

// 优先级选项
const priorityOptions = [
  { value: 'low', label: '低', type: 'info' },
  { value: 'medium', label: '中', type: 'warning' },
  { value: 'high', label: '高', type: 'danger' },
  { value: 'urgent', label: '紧急', type: 'danger' }
]

// 状态选项
const statusOptions = [
  { value: 'todo', label: '待处理', type: 'info' },
  { value: 'in_progress', label: '进行中', type: 'primary' },
  { value: 'completed', label: '已完成', type: 'success' },
  { value: 'cancelled', label: '已取消', type: 'danger' }
]

// 获取任务列表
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

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.status = undefined
  queryParams.priority = undefined
  queryParams.assigneeId = undefined
  queryParams.keyword = undefined
  getTaskList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getTaskList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getTaskList()
}

// 查看详情
const viewDetail = (row: Task) => {
  router.push(`/merchant/oa/tasks/detail?id=${row.id}`)
}

// 编辑任务
const handleEdit = (row: Task) => {
  router.push(`/merchant/oa/tasks/create?id=${row.id}`)
}

// 取消任务
const handleCancel = async (row: Task) => {
  if (row.status !== 'todo' && row.status !== 'in_progress') {
    ElMessage.warning('当前状态无法取消')
    return
  }
  
  try {
    await ElMessageBox.confirm('确定要取消该任务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await cancelTask(row.id)
    ElMessage.success('取消成功')
    getTaskList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('取消任务失败:', error)
    }
  }
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

// 切换到看板视图
const goToKanban = () => {
  router.push('/merchant/oa/tasks/kanban')
}

// 检查是否即将超期（3 天内）
const isUrgent = (dueDate: string) => {
  const now = new Date()
  const due = new Date(dueDate)
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diffDays <= 3 && diffDays >= 0
}

// 检查是否已超期
const isOverdue = (dueDate: string, status: string) => {
  if (status === 'completed' || status === 'cancelled') return false
  const now = new Date()
  const due = new Date(dueDate)
  return due < now
}

// 导出任务列表
const exportTasks = () => {
  const headers = ['ID', '任务标题', '负责人', '优先级', '状态', '进度', '截止时间']
  const rows = taskList.value.map(task => [
    task.id,
    task.title,
    task.assigneeName,
    priorityOptions.find(opt => opt.value === task.priority)?.label || task.priority,
    statusOptions.find(opt => opt.value === task.status)?.label || task.status,
    `${task.progress}%`,
    formatDate(task.dueDate)
  ])
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `任务列表_${new Date().toLocaleDateString('zh-CN')}.csv`
  link.click()
  
  ElMessage.success('导出成功')
}

onMounted(() => {
  getTaskList()
})
</script>

<template>
  <div class="oa-tasks">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>任务管理</h2>
          <div>
            <el-button :icon="Grid" circle @click="goToKanban" title="看板视图" />
            <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/tasks/create')">
              创建任务
            </el-button>
          </div>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="queryParams.priority" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in priorityOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索任务标题"
            style="width: 200px"
            clearable
            @keyup.enter="getTaskList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getTaskList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 任务列表表格 -->
      <el-table :data="taskList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="任务标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="assigneeName" label="负责人" width="120" />
        <el-table-column prop="priority" label="优先级" width="100">
          <template #default="{ row }">
            <el-tag :type="priorityOptions.find(opt => opt.value === row.priority)?.type" size="small">
              {{ priorityOptions.find(opt => opt.value === row.priority)?.label || row.priority }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusOptions.find(opt => opt.value === row.status)?.type">
              {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="进度" width="100">
          <template #default="{ row }">
            <el-progress :percentage="row.progress" :status="row.status === 'completed' ? 'success' : undefined" />
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="截止时间" width="120">
          <template #default="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="View" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button 
              link 
              type="primary" 
              :icon="Edit" 
              @click="handleEdit(row)"
              v-if="row.status !== 'completed' && row.status !== 'cancelled'"
            >
              编辑
            </el-button>
            <el-button 
              link 
              type="danger" 
              @click="handleCancel(row)"
              v-if="row.status !== 'completed' && row.status !== 'cancelled'"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<style scoped>
.oa-tasks {
  padding: 0;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
</style>
