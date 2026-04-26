<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Plus } from '@element-plus/icons-vue'
import type { Task } from '@/api/oa'
import { getTasks, updateTask } from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 任务列表
const todoTasks = ref<Task[]>([])
const inProgressTasks = ref<Task[]>([])
const completedTasks = ref<Task[]>([])

// 获取任务列表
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

// 拖拽开始
const handleDragStart = (e: DragEvent, task: Task) => {
  if (e.dataTransfer) {
    e.dataTransfer.setData('taskId', task.id.toString())
  }
}

// 拖拽放下
const handleDrop = async (e: DragEvent, status: string) => {
  e.preventDefault()
  const taskId = e.dataTransfer?.getData('taskId')
  if (!taskId) return

  try {
    await updateTask(Number(taskId), { status: status as any })
    ElMessage.success('更新成功')
    getTaskList()
  } catch (error) {
    console.error('更新任务状态失败:', error)
  }
}

// 允许放下
const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
}

// 查看详情
const viewDetail = (task: Task) => {
  router.push(`/merchant/oa/tasks/detail?id=${task.id}`)
}

// 返回列表
const goBack = () => {
  router.push('/merchant/oa/tasks')
}

// 获取优先级类型
const getPriorityType = (priority: string) => {
  const typeMap: Record<string, string> = {
    low: 'info',
    medium: 'warning',
    high: 'danger',
    urgent: 'danger'
  }
  return typeMap[priority] || 'info'
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

onMounted(() => {
  getTaskList()
})
</script>

<template>
  <div class="task-kanban">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>任务看板</h2>
          <div class="header-stats">
            <el-tag type="info">总计：{{ stats.total }}</el-tag>
            <el-tag type="danger" style="margin-left: 8px">超期：{{ stats.overdue }}</el-tag>
          </div>
          <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/tasks/create')">
            创建任务
          </el-button>
        </div>
      </template>

      <div class="kanban-container" v-loading="loading">
        <!-- 待处理列 -->
        <div class="kanban-column" @dragover="handleDragOver" @drop="handleDrop($event, 'todo')">
          <div class="column-header todo-header">
            <h3>待处理</h3>
            <el-tag type="info">{{ todoTasks.length }}</el-tag>
          </div>
          <div class="column-content">
            <div
              v-for="task in todoTasks"
              :key="task.id"
              class="task-card"
              :class="{ 'urgent': isUrgent(task.dueDate), 'overdue': isOverdue(task.dueDate, task.status) }"
              draggable="true"
              @dragstart="handleDragStart($event, task)"
              @click="viewDetail(task)"
            >
              <div class="task-header">
                <div class="task-title">{{ task.title }}</div>
                <el-icon v-if="isOverdue(task.dueDate, task.status)" color="#F56C6C" class="warning-icon"><Warning /></el-icon>
                <el-icon v-else-if="isUrgent(task.dueDate)" color="#E6A23C" class="warning-icon"><Warning /></el-icon>
              </div>
              <div class="task-meta">
                <el-tag :type="getPriorityType(task.priority)" size="small">
                  {{ getPriorityType(task.priority) === 'danger' ? '紧急' : getPriorityType(task.priority) === 'warning' ? '高' : getPriorityType(task.priority) === 'info' ? '低' : '中' }}
                </el-tag>
                <span class="task-assignee">{{ task.assigneeName }}</span>
              </div>
              <div class="task-due" :style="{ color: isOverdue(task.dueDate, task.status) ? '#F56C6C' : isUrgent(task.dueDate) ? '#E6A23C' : '' }">
                截止：{{ formatDate(task.dueDate) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 进行中列 -->
        <div class="kanban-column" @dragover="handleDragOver" @drop="handleDrop($event, 'in_progress')">
          <div class="column-header progress-header">
            <h3>进行中</h3>
            <el-tag type="primary">{{ inProgressTasks.length }}</el-tag>
          </div>
          <div class="column-content">
            <div
              v-for="task in inProgressTasks"
              :key="task.id"
              class="task-card"
              :class="{ 'urgent': isUrgent(task.dueDate), 'overdue': isOverdue(task.dueDate, task.status) }"
              draggable="true"
              @dragstart="handleDragStart($event, task)"
              @click="viewDetail(task)"
            >
              <div class="task-header">
                <div class="task-title">{{ task.title }}</div>
                <el-icon v-if="isOverdue(task.dueDate, task.status)" color="#F56C6C" class="warning-icon"><Warning /></el-icon>
                <el-icon v-else-if="isUrgent(task.dueDate)" color="#E6A23C" class="warning-icon"><Warning /></el-icon>
              </div>
              <div class="task-meta">
                <el-tag :type="getPriorityType(task.priority)" size="small">
                  {{ getPriorityType(task.priority) === 'danger' ? '紧急' : getPriorityType(task.priority) === 'warning' ? '高' : getPriorityType(task.priority) === 'info' ? '低' : '中' }}
                </el-tag>
                <span class="task-assignee">{{ task.assigneeName }}</span>
              </div>
              <el-progress :percentage="task.progress" :stroke-width="8" style="margin: 8px 0" />
              <div class="task-due" :style="{ color: isOverdue(task.dueDate, task.status) ? '#F56C6C' : isUrgent(task.dueDate) ? '#E6A23C' : '' }">
                截止：{{ formatDate(task.dueDate) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 已完成列 -->
        <div class="kanban-column" @dragover="handleDragOver" @drop="handleDrop($event, 'completed')">
          <div class="column-header completed-header">
            <h3>已完成</h3>
            <el-tag type="success">{{ completedTasks.length }}</el-tag>
          </div>
          <div class="column-content">
            <div
              v-for="task in completedTasks"
              :key="task.id"
              class="task-card completed"
              draggable="true"
              @dragstart="handleDragStart($event, task)"
              @click="viewDetail(task)"
            >
              <div class="task-title">{{ task.title }}</div>
              <div class="task-meta">
                <el-tag type="success" size="small">已完成</el-tag>
                <span class="task-assignee">{{ task.assigneeName }}</span>
              </div>
              <div class="task-due">
                完成：{{ formatDate(task.completedAt || task.dueDate) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.task-kanban {
  padding: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
  flex: 1;
}

.header-stats {
  display: flex;
  gap: 8px;
}

.kanban-container {
  display: flex;
  gap: 20px;
  margin-top: 20px;
  overflow-x: auto;
  min-height: 600px;
}

.kanban-column {
  flex: 1;
  min-width: 300px;
  background-color: #f5f7fa;
  border-radius: 8px;
  padding: 15px;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 2px solid #e4e7ed;
}

.column-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.column-content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.task-card {
  background-color: white;
  border-radius: 6px;
  padding: 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s;
  border-left: 3px solid transparent;
}

.task-card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.task-card.urgent {
  border-left-color: #E6A23C;
  background-color: #fdf6ec;
}

.task-card.overdue {
  border-left-color: #F56C6C;
  background-color: #fef0f0;
}

.task-card.completed {
  opacity: 0.8;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 10px;
}

.task-title {
  font-weight: bold;
  color: #303133;
  font-size: 14px;
  flex: 1;
}

.warning-icon {
  flex-shrink: 0;
}

.task-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.task-assignee {
  font-size: 12px;
  color: #909399;
}

.task-due {
  font-size: 12px;
  color: #909399;
}

.todo-header {
  border-bottom-color: #909399;
}

.progress-header {
  border-bottom-color: #409EFF;
}

.completed-header {
  border-bottom-color: #67C23A;
}
</style>
