<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { OperationProject, ProjectTask } from '@/api/pms/operation-project'
import {
  getOperationProjectDetail,
  getProjectTaskProgress,
  getProjectTaskStatistics,
  updateProjectTaskStatus
} from '@/api/pms/operation-project'

const router = useRouter()
const route = useRoute()

// 加载状态
const loading = ref(false)

// 项目详情
const project = ref<OperationProject | null>(null)

// 任务进度数据
const taskProgress = ref({
  totalTasks: 0,
  completedTasks: 0,
  progress: 0,
  estimatedCompletionDate: '',
  tasksByPriority: {
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0
  }
})

// 任务统计数据
const taskStatistics = ref({
  totalTasks: 0,
  pendingTasks: 0,
  inProgressTasks: 0,
  completedTasks: 0,
  blockedTasks: 0,
  completionRate: 0,
  overdueTasks: 0
})

// 任务列表（按状态分组）
const tasksByStatus = reactive({
  pending: [] as ProjectTask[],
  in_progress: [] as ProjectTask[],
  completed: [] as ProjectTask[],
  blocked: [] as ProjectTask[]
})

// 项目日志
const projectLogs = ref<any[]>([])
const logFormVisible = ref(false)
const logFormData = reactive({
  content: '',
  logType: 'info'
})

// 预算数据
const budgetData = ref({
  totalBudget: 0,
  actualCost: 0,
  remaining: 0,
  usageRate: 0
})

// 项目状态映射
const statusMap: Record<string, { text: string; type: 'primary' | 'success' | 'warning' | 'danger' }> = {
  planning: { text: '策划中', type: 'primary' },
  ongoing: { text: '进行中', type: 'success' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}

// 任务优先级映射
const priorityMap: Record<string, { text: string; type: string }> = {
  low: { text: '低', type: 'info' },
  medium: { text: '中', type: '' },
  high: { text: '高', type: 'warning' },
  urgent: { text: '紧急', type: 'danger' }
}

// 获取项目详情
const fetchProjectDetail = async () => {
  const projectId = route.query.id
  if (!projectId) {
    ElMessage.error('项目 ID 不存在')
    router.push('/admin/pms/project/list')
    return
  }

  loading.value = true
  try {
    const response = await getOperationProjectDetail(Number(projectId))
    project.value = response.data

    // 设置预算数据
    budgetData.value = {
      totalBudget: response.data.budget || 0,
      actualCost: 0, // 实际花费需要从其他接口获取
      remaining: (response.data.budget || 0),
      usageRate: 0
    }

    // 获取任务进度和统计
    await Promise.all([
      fetchTaskProgress(Number(projectId)),
      fetchTaskStatistics(Number(projectId)),
      fetchTasks(Number(projectId))
    ])
  } catch (error) {
    ElMessage.error('获取项目详情失败')
    console.error('Error fetching project detail:', error)
  } finally {
    loading.value = false
  }
}

// 获取任务进度
const fetchTaskProgress = async (projectId: number) => {
  try {
    const response = await getProjectTaskProgress(projectId)
    taskProgress.value = response.data
  } catch (error) {
    console.error('Error fetching task progress:', error)
  }
}

// 获取任务统计
const fetchTaskStatistics = async (projectId: number) => {
  try {
    const response = await getProjectTaskStatistics(projectId)
    taskStatistics.value = response.data
  } catch (error) {
    console.error('Error fetching task statistics:', error)
  }
}

// 获取任务列表
const fetchTasks = async (projectId: number) => {
  try {
    // 这里简化处理，实际应该调用 API 获取任务列表
    // 然后按状态分组
    tasksByStatus.pending = []
    tasksByStatus.in_progress = []
    tasksByStatus.completed = []
    tasksByStatus.blocked = []
  } catch (error) {
    console.error('Error fetching tasks:', error)
  }
}

// 更新任务状态
const handleUpdateTaskStatus = async (task: ProjectTask, newStatus: string) => {
  const projectId = route.query.id
  if (!projectId) return

  try {
    await updateProjectTaskStatus(Number(projectId), task.id, newStatus as any)
    ElMessage.success('状态更新成功')
    await fetchTasks(Number(projectId))
    await fetchTaskProgress(Number(projectId))
    await fetchTaskStatistics(Number(projectId))
  } catch (error) {
    ElMessage.error('更新状态失败')
    console.error('Error updating task status:', error)
  }
}

// 添加项目日志
const handleAddLog = () => {
  logFormVisible.value = true
}

// 保存项目日志
const handleSaveLog = () => {
  // 这里应该调用 API 保存日志
  projectLogs.value.unshift({
    id: Date.now(),
    content: logFormData.content,
    logType: logFormData.logType,
    createdAt: new Date().toLocaleString('zh-CN')
  })

  ElMessage.success('日志添加成功')
  logFormVisible.value = false
  logFormData.content = ''
  logFormData.logType = 'info'
}

// 更新项目进度
const handleUpdateProgress = () => {
  // 打开进度更新对话框
  ElMessage.info('进度更新功能开发中')
}

// 返回项目列表
const handleBack = () => {
  router.push('/admin/pms/project/list')
}

// 编辑项目
const handleEdit = () => {
  const projectId = route.query.id
  if (projectId) {
    router.push(`/admin/pms/project/edit?id=${projectId}`)
  }
}

// 计算预警信息
const warnings = computed(() => {
  const warns: string[] = []

  // 逾期任务预警
  if (taskStatistics.value.overdueTasks > 0) {
    warns.push(`有 ${taskStatistics.value.overdueTasks} 个任务已逾期`)
  }

  // 阻塞任务预警
  if (taskStatistics.value.blockedTasks > 0) {
    warns.push(`有 ${taskStatistics.value.blockedTasks} 个任务被阻塞`)
  }

  // 预算超支预警
  if (budgetData.value.usageRate > 80) {
    warns.push(`预算使用率已达 ${budgetData.value.usageRate.toFixed(1)}%`)
  }

  return warns
})

// ECharts 实例
const ganttChartRef = ref<any>(null)
const progressChartRef = ref<any>(null)

// 初始化甘特图
const initGanttChart = () => {
  // 这里使用简化的甘特图实现
  // 实际项目中建议使用专业的甘特图组件
}

// 初始化进度图表
const initProgressChart = () => {
  // 使用 ECharts 绘制进度图表
}

onMounted(() => {
  fetchProjectDetail()
  initGanttChart()
  initProgressChart()
})
</script>

<template>
  <div class="project-monitor">
    <!-- 顶部项目信息 -->
    <el-card shadow="hover" v-loading="loading" class="project-info-card">
      <div class="project-header">
        <div class="project-title-section">
          <h1 class="project-title">{{ project?.projectName }}</h1>
          <el-tag :type="statusMap[project?.status || 'planning']?.type" size="large">
            {{ statusMap[project?.status || 'planning']?.text }}
          </el-tag>
        </div>
        <div class="project-actions">
          <el-button @click="handleBack">
            <i class="fa fa-arrow-left"></i> 返回
          </el-button>
          <el-button type="primary" @click="handleEdit">
            <i class="fa fa-edit"></i> 编辑项目
          </el-button>
          <el-button type="success" @click="handleUpdateProgress">
            <i class="fa fa-refresh"></i> 更新进度
          </el-button>
        </div>
      </div>

      <el-descriptions :column="4" border class="project-descriptions">
        <el-descriptions-item label="项目类型">
          {{ project?.projectType === 'promotion' ? '推广活动' : project?.projectType === 'activity' ? '营销活动' : '合作项目' }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人">
          {{ project?.managerName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="开始日期">
          {{ project?.startDate }}
        </el-descriptions-item>
        <el-descriptions-item label="结束日期">
          {{ project?.endDate }}
        </el-descriptions-item>
        <el-descriptions-item label="项目预算">
          <span v-if="project?.budget">¥{{ project.budget.toLocaleString() }}</span>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="实际花费">
          ¥{{ budgetData.actualCost.toLocaleString() }}
        </el-descriptions-item>
        <el-descriptions-item label="预算剩余">
          ¥{{ budgetData.remaining.toLocaleString() }}
        </el-descriptions-item>
        <el-descriptions-item label="预算使用率">
          <el-progress
            :percentage="budgetData.usageRate"
            :status="budgetData.usageRate > 80 ? 'exception' : undefined"
          />
        </el-descriptions-item>
      </el-descriptions>

      <div class="project-description">
        <h3>项目描述</h3>
        <p>{{ project?.description || '暂无描述' }}</p>
      </div>
    </el-card>

    <!-- 预警信息 -->
    <el-alert
      v-if="warnings.length > 0"
      title="预警信息"
      type="warning"
      :closable="false"
      show-icon
      class="warning-alert"
    >
      <ul class="warning-list">
        <li v-for="(warning, index) in warnings" :key="index">{{ warning }}</li>
      </ul>
    </el-alert>

    <!-- 项目进度 -->
    <el-row :gutter="16" class="progress-section">
      <el-col :span="16">
        <el-card shadow="hover" class="progress-card">
          <template #header>
            <div class="card-header">
              <h3>项目整体进度</h3>
              <span class="progress-text">{{ taskProgress.progress.toFixed(1) }}%</span>
            </div>
          </template>
          <el-progress
            :percentage="taskProgress.progress"
            :stroke-width="20"
            :text-inside="true"
          />
          <div class="progress-details">
            <div class="progress-item">
              <span class="label">总任务数</span>
              <span class="value">{{ taskProgress.totalTasks }}</span>
            </div>
            <div class="progress-item">
              <span class="label">已完成任务</span>
              <span class="value">{{ taskProgress.completedTasks }}</span>
            </div>
            <div class="progress-item">
              <span class="label">预计完成日期</span>
              <span class="value">{{ taskProgress.estimatedCompletionDate || '-' }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card shadow="hover" class="priority-card">
          <template #header>
            <h3>任务优先级分布</h3>
          </template>
          <div class="priority-stats">
            <div class="priority-item">
              <el-tag type="danger" size="large">紧急</el-tag>
              <span class="count">{{ taskProgress.tasksByPriority.urgent }}</span>
            </div>
            <div class="priority-item">
              <el-tag type="warning" size="large">高</el-tag>
              <span class="count">{{ taskProgress.tasksByPriority.high }}</span>
            </div>
            <div class="priority-item">
              <el-tag size="large">中</el-tag>
              <span class="count">{{ taskProgress.tasksByPriority.medium }}</span>
            </div>
            <div class="priority-item">
              <el-tag type="info" size="large">低</el-tag>
              <span class="count">{{ taskProgress.tasksByPriority.low }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 任务看板 -->
    <el-card shadow="hover" class="kanban-card">
      <template #header>
        <div class="card-header">
          <h3>任务状态看板</h3>
          <el-button type="primary" size="small" @click="handleAddLog">
            <i class="fa fa-plus"></i> 添加日志
          </el-button>
        </div>
      </template>

      <el-row :gutter="16" class="kanban-board">
        <!-- 待处理 -->
        <el-col :span="6">
          <div class="kanban-column pending">
            <div class="column-header">
              <h4>待处理</h4>
              <el-tag>{{ tasksByStatus.pending.length }}</el-tag>
            </div>
            <div class="column-content">
              <div
                v-for="task in tasksByStatus.pending"
                :key="task.id"
                class="task-card"
              >
                <div class="task-title">{{ task.taskName }}</div>
                <div class="task-meta">
                  <el-tag :type="priorityMap[task.priority]?.type" size="small">
                    {{ priorityMap[task.priority]?.text }}
                  </el-tag>
                  <span class="task-due">{{ task.dueDate }}</span>
                </div>
                <div class="task-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleUpdateTaskStatus(task, 'in_progress')"
                  >
                    开始
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 进行中 -->
        <el-col :span="6">
          <div class="kanban-column in-progress">
            <div class="column-header">
              <h4>进行中</h4>
              <el-tag type="success">{{ tasksByStatus.in_progress.length }}</el-tag>
            </div>
            <div class="column-content">
              <div
                v-for="task in tasksByStatus.in_progress"
                :key="task.id"
                class="task-card"
              >
                <div class="task-title">{{ task.taskName }}</div>
                <div class="task-meta">
                  <el-tag :type="priorityMap[task.priority]?.type" size="small">
                    {{ priorityMap[task.priority]?.text }}
                  </el-tag>
                  <span class="task-due">{{ task.dueDate }}</span>
                </div>
                <div class="task-actions">
                  <el-button
                    type="success"
                    size="small"
                    @click="handleUpdateTaskStatus(task, 'completed')"
                  >
                    完成
                  </el-button>
                  <el-button
                    type="danger"
                    size="small"
                    @click="handleUpdateTaskStatus(task, 'blocked')"
                  >
                    阻塞
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 已完成 -->
        <el-col :span="6">
          <div class="kanban-column completed">
            <div class="column-header">
              <h4>已完成</h4>
              <el-tag type="success">{{ tasksByStatus.completed.length }}</el-tag>
            </div>
            <div class="column-content">
              <div
                v-for="task in tasksByStatus.completed"
                :key="task.id"
                class="task-card"
              >
                <div class="task-title">{{ task.taskName }}</div>
                <div class="task-meta">
                  <el-tag :type="priorityMap[task.priority]?.type" size="small">
                    {{ priorityMap[task.priority]?.text }}
                  </el-tag>
                  <span class="task-due">{{ task.dueDate }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 阻塞 -->
        <el-col :span="6">
          <div class="kanban-column blocked">
            <div class="column-header">
              <h4>阻塞</h4>
              <el-tag type="danger">{{ tasksByStatus.blocked.length }}</el-tag>
            </div>
            <div class="column-content">
              <div
                v-for="task in tasksByStatus.blocked"
                :key="task.id"
                class="task-card"
              >
                <div class="task-title">{{ task.taskName }}</div>
                <div class="task-meta">
                  <el-tag :type="priorityMap[task.priority]?.type" size="small">
                    {{ priorityMap[task.priority]?.text }}
                  </el-tag>
                  <span class="task-due">{{ task.dueDate }}</span>
                </div>
                <div class="task-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleUpdateTaskStatus(task, 'pending')"
                  >
                    恢复
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 项目日志 -->
    <el-card shadow="hover" class="logs-card">
      <template #header>
        <h3>项目日志</h3>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="log in projectLogs"
          :key="log.id"
          :timestamp="log.createdAt"
          placement="top"
          :type="log.logType"
        >
          <el-card>
            <p>{{ log.content }}</p>
          </el-card>
        </el-timeline-item>
        <el-empty v-if="projectLogs.length === 0" description="暂无项目日志" />
      </el-timeline>
    </el-card>

    <!-- 添加日志对话框 -->
    <el-dialog
      v-model="logFormVisible"
      title="添加项目日志"
      width="600px"
    >
      <el-form :model="logFormData" label-width="80px">
        <el-form-item label="日志类型">
          <el-select v-model="logFormData.logType" style="width: 100%">
            <el-option label="信息" value="info" />
            <el-option label="警告" value="warning" />
            <el-option label="错误" value="danger" />
            <el-option label="成功" value="success" />
          </el-select>
        </el-form-item>
        <el-form-item label="日志内容" required>
          <el-input
            v-model="logFormData.content"
            type="textarea"
            :rows="4"
            placeholder="请输入日志内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="logFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveLog">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.project-monitor {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.project-info-card,
.progress-card,
.priority-card,
.kanban-card,
.logs-card {
  border-radius: 8px;
  overflow: hidden;
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.project-title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.project-title {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
  margin: 0;
}

.project-actions {
  display: flex;
  gap: 12px;
}

.project-descriptions {
  margin-bottom: 24px;
}

.project-description {
  margin-top: 16px;
}

.project-description h3 {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin-bottom: 8px;
}

.project-description p {
  font-size: 14px;
  color: #666666;
  line-height: 1.6;
  margin: 0;
}

.warning-alert {
  border-radius: 8px;
}

.warning-list {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.warning-list li {
  font-size: 14px;
  color: #8a6d3b;
  line-height: 1.8;
}

.progress-section {
  margin-bottom: 16px;
}

.progress-card,
.priority-card {
  border-radius: 8px;
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin: 0;
}

.progress-text {
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
}

.progress-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
}

.progress-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.progress-item .label {
  font-size: 13px;
  color: #999999;
  margin-bottom: 8px;
}

.progress-item .value {
  font-size: 18px;
  font-weight: semibold;
  color: #333333;
}

.priority-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.priority-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 8px;
}

.priority-item .count {
  font-size: 24px;
  font-weight: bold;
  color: #333333;
}

.kanban-board {
  margin-top: 8px;
}

.kanban-column {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
  min-height: 400px;
}

.kanban-column.pending .column-header {
  border-left: 4px solid #909399;
}

.kanban-column.in-progress .column-header {
  border-left: 4px solid #67c23a;
}

.kanban-column.completed .column-header {
  border-left: 4px solid #67c23a;
}

.kanban-column.blocked .column-header {
  border-left: 4px solid #f56c6c;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #ffffff;
  border-radius: 4px;
  margin-bottom: 12px;
}

.column-header h4 {
  font-size: 14px;
  font-weight: semibold;
  color: #333333;
  margin: 0;
}

.column-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-card {
  background: #ffffff;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.task-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.task-title {
  font-size: 14px;
  font-weight: semibold;
  color: #333333;
  margin-bottom: 8px;
}

.task-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-due {
  font-size: 12px;
  color: #999999;
}

.task-actions {
  display: flex;
  gap: 8px;
}

.logs-card {
  border-radius: 8px;
  overflow: hidden;
}

.logs-card h3 {
  font-size: 16px;
  font-weight: semibold;
  color: #333333;
  margin: 0;
}
</style>
