<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Check, Refresh } from '@element-plus/icons-vue'
import type { Task, TaskLog } from '@/api/oa'
import { getTaskById, updateTaskProgress, completeTask, getTaskLogs } from '@/api/oa'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)
const submitting = ref(false)

// 任务详情
const task = ref<Task | null>(null)

// 任务日志
const logs = ref<TaskLog[]>([])

// 进度值
const progress = ref(0)

// 获取任务详情
const getTaskDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('任务 ID 不能为空')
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

// 获取任务日志
const getLogs = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    logs.value = await getTaskLogs(Number(id))
  } catch (error) {
    console.error('获取任务日志失败:', error)
  }
}

// 更新进度
const updateProgress = async () => {
  if (!task.value) return
  
  submitting.value = true
  try {
    await updateTaskProgress(task.value.id, progress.value)
    ElMessage.success('更新成功')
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

// 完成任务
const complete = async () => {
  if (!task.value) return
  
  submitting.value = true
  try {
    await completeTask(task.value.id)
    ElMessage.success('任务已完成')
    getTaskDetail()
    getLogs()
  } catch (error) {
    console.error('完成任务失败:', error)
  } finally {
    submitting.value = false
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取优先级名称和类型
const getPriorityInfo = (priority: string) => {
  const priorityMap: Record<string, { label: string; type: string }> = {
    low: { label: '低', type: 'info' },
    medium: { label: '中', type: 'warning' },
    high: { label: '高', type: 'danger' },
    urgent: { label: '紧急', type: 'danger' }
  }
  return priorityMap[priority] || { label: priority, type: 'info' }
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return statusMap[status] || status
}

onMounted(() => {
  getTaskDetail()
  getLogs()
})
</script>

<template>
  <div class="task-detail">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>任务详情</h2>
        </div>
      </template>

      <div v-if="task" class="detail-content">
        <!-- 任务基本信息 -->
        <el-descriptions title="任务信息" :column="2" border>
          <el-descriptions-item label="任务 ID">{{ task.id }}</el-descriptions-item>
          <el-descriptions-item label="任务状态">
            <el-tag>
              {{ getStatusName(task.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="任务标题" :span="2">{{ task.title }}</el-descriptions-item>
          <el-descriptions-item label="任务描述" :span="2">
            {{ task.description || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="负责人">{{ task.assigneeName }}</el-descriptions-item>
          <el-descriptions-item label="创建人">{{ task.creatorName }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityInfo(task.priority).type">
              {{ getPriorityInfo(task.priority).label }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="进度">
            <el-progress :percentage="task.progress" :status="task.status === 'completed' ? 'success' : undefined" />
          </el-descriptions-item>
          <el-descriptions-item label="截止时间">
            <span :style="{ color: isOverdue ? '#F56C6C' : isUrgent ? '#E6A23C' : '' }">
              {{ formatDate(task.dueDate) }}
            </span>
            <el-tag v-if="isOverdue" type="danger" size="small" style="margin-left: 8px">已超期</el-tag>
            <el-tag v-else-if="isUrgent" type="warning" size="small" style="margin-left: 8px">即将超期</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(task.createdAt) }}</el-descriptions-item>
        </el-descriptions>

        <!-- 效率分析 -->
        <div v-if="efficiencyMetrics" class="section">
          <h3><el-icon><TrendCharts /></el-icon> 效率分析</h3>
          <div class="metrics-cards">
            <el-card shadow="hover" class="metric-card">
              <div class="metric-label">已进行天数</div>
              <div class="metric-value">{{ efficiencyMetrics.totalDays }}天</div>
            </el-card>
            <el-card shadow="hover" class="metric-card">
              <div class="metric-label">实际日均进度</div>
              <div class="metric-value">{{ efficiencyMetrics.progressRate }}%</div>
            </el-card>
            <el-card shadow="hover" class="metric-card">
              <div class="metric-label">预期日均进度</div>
              <div class="metric-value">{{ efficiencyMetrics.expectedDailyProgress }}%</div>
            </el-card>
            <el-card shadow="hover" class="metric-card">
              <div class="metric-label">剩余天数</div>
              <div class="metric-value" :style="{ color: remainingDays <= 3 ? '#F56C6C' : '#67C23A' }">
                {{ remainingDays > 0 ? remainingDays + '天' : '已到期' }}
              </div>
            </el-card>
          </div>
        </div>

        <!-- 进度更新 -->
        <div v-if="task.status !== 'completed' && task.status !== 'cancelled'" class="section">
          <h3><el-icon><Refresh /></el-icon> 更新进度</h3>
          <div class="progress-control">
            <el-slider v-model="progress" :min="0" :max="100" :step="5" style="flex: 1" />
            <el-button type="primary" :icon="Refresh" :loading="submitting" @click="updateProgress">
              更新
            </el-button>
            <el-button type="success" :icon="Check" :loading="submitting" @click="complete" v-if="progress === 100">
              完成任务
            </el-button>
          </div>
        </div>

        <!-- 任务日志 -->
        <div class="section">
          <h3><el-icon><Timer /></el-icon> 任务日志</h3>
          <el-timeline>
            <el-timeline-item
              v-for="log in logs"
              :key="log.id"
              :timestamp="formatDate(log.createdAt)"
              placement="top"
            >
              <el-card>
                <h4>{{ log.operatorName }}</h4>
                <p>{{ log.action }}</p>
                <p v-if="log.content">{{ log.content }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
          <div v-if="logs.length === 0" class="empty-text">
            暂无日志记录
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.task-detail {
  padding: 0;
  max-width: 1000px;
  margin: 0 auto;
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

.detail-content {
  margin-top: 20px;
}

.section {
  margin-top: 30px;
}

.section h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
  display: flex;
  align-items: center;
  gap: 8px;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}

.metrics-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
}

.metric-card {
  text-align: center;
}

.metric-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.progress-control {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.empty-text {
  color: #909399;
  font-size: 14px;
  text-align: center;
  padding: 20px;
}
</style>
