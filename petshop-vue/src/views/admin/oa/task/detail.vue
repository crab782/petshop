<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getTaskDetail,
  updateTask,
  updateProgress,
  completeTask,
  cancelTask,
  pauseTask,
  resumeTask,
  getTaskLogs,
  getTaskComments,
  addComment,
  type Task,
  type TaskLog,
  type TaskComment
} from '@/api/admin/oa/task'
import {
  ArrowLeft,
  Edit,
  Check,
  Close,
  VideoPause,
  VideoPlay,
  Clock,
  Document,
  User,
  ChatDotRound
} from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitLoading = ref(false)
const task = ref<Task | null>(null)
const taskLogs = ref<TaskLog[]>([])
const taskComments = ref<TaskComment[]>([])

const showProgressSlider = ref(false)
const progressValue = ref(0)

const showCommentInput = ref(false)
const commentText = ref('')

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const loadTaskDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('任务 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getTaskDetail(parseInt(id))
    task.value = data
    progressValue.value = data.progress
  } catch (error) {
    ElMessage.error('加载任务详情失败')
    console.error('Error loading task detail:', error)
  } finally {
    loading.value = false
  }
}

const loadTaskLogs = async () => {
  const id = route.query.id as string
  if (!id || !task.value) return

  try {
    const params = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    }
    const response = await getTaskLogs(task.value.id, params)
    taskLogs.value = response.data || []
    pagination.value.total = response.total || taskLogs.value.length
  } catch (error) {
    console.error('Error loading task logs:', error)
  }
}

const loadTaskComments = async () => {
  const id = route.query.id as string
  if (!id || !task.value) return

  try {
    const params = {
      page: 1,
      pageSize: 50
    }
    const response = await getTaskComments(task.value.id, params)
    taskComments.value = response.data || []
  } catch (error) {
    console.error('Error loading task comments:', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleUpdateProgress = async () => {
  if (!task.value) return

  showProgressSlider.value = true
  progressValue.value = task.value.progress
}

const confirmProgressUpdate = async () => {
  if (!task.value) return

  submitLoading.value = true
  try {
    await updateProgress(task.value.id, progressValue.value)
    ElMessage.success('进度更新成功')
    showProgressSlider.value = false
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('进度更新失败')
    console.error('Error updating progress:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleCompleteTask = async () => {
  if (!task.value) return

  try {
    await ElMessageBox.confirm(
      '确定要将此任务标记为完成吗？',
      '完成任务',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    submitLoading.value = true
    await completeTask(task.value.id)
    ElMessage.success('任务已完成')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('完成任务失败')
      console.error('Error completing task:', error)
    }
  } finally {
    submitLoading.value = false
  }
}

const handlePauseTask = async () => {
  if (!task.value) return

  const { value: reason } = await ElMessageBox.prompt(
    '请输入暂停原因',
    '暂停任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入暂停原因',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!reason) return

  try {
    submitLoading.value = true
    await pauseTask(task.value.id, reason)
    ElMessage.success('任务已暂停')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('暂停任务失败')
    console.error('Error pausing task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleResumeTask = async () => {
  if (!task.value) return

  try {
    await ElMessageBox.confirm(
      '确定要恢复此任务吗？',
      '恢复任务',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    submitLoading.value = true
    await resumeTask(task.value.id)
    ElMessage.success('任务已恢复')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('恢复任务失败')
      console.error('Error resuming task:', error)
    }
  } finally {
    submitLoading.value = false
  }
}

const handleCancelTask = async () => {
  if (!task.value) return

  const { value: reason } = await ElMessageBox.prompt(
    '请输入取消原因',
    '取消任务',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /.+/,
      inputErrorMessage: '请输入取消原因',
      type: 'warning'
    }
  ).catch(() => ({ value: '' }))

  if (!reason) return

  try {
    submitLoading.value = true
    await cancelTask(task.value.id, reason)
    ElMessage.success('任务已取消')
    await loadTaskDetail()
    await loadTaskLogs()
  } catch (error) {
    ElMessage.error('取消任务失败')
    console.error('Error canceling task:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleAddComment = async () => {
  if (!task.value || !commentText.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  submitLoading.value = true
  try {
    await addComment(task.value.id, commentText.value.trim())
    ElMessage.success('评论添加成功')
    commentText.value = ''
    showCommentInput.value = false
    await loadTaskComments()
  } catch (error) {
    ElMessage.error('添加评论失败')
    console.error('Error adding comment:', error)
  } finally {
    submitLoading.value = false
  }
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

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    pending_review: '待审核',
    completed: '已完成',
    cancelled: '已取消',
    paused: '已暂停'
  }
  return map[status] || status
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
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

const getActionLabel = (action: string) => {
  const map: Record<string, string> = {
    create: '创建',
    update: '更新',
    assign: '分配',
    progress: '更新进度',
    complete: '完成',
    cancel: '取消',
    pause: '暂停',
    resume: '恢复'
  }
  return map[action] || action
}

const getActionClass = (action: string) => {
  const map: Record<string, string> = {
    create: 'action-create',
    update: 'action-update',
    assign: 'action-assign',
    progress: 'action-progress',
    complete: 'action-complete',
    cancel: 'action-cancel',
    pause: 'action-pause',
    resume: 'action-resume'
  }
  return map[action] || ''
}

onMounted(() => {
  loadTaskDetail()
  loadTaskLogs()
  loadTaskComments()
})
</script>

<template>
  <div class="task-detail">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/task' }">任务管理</el-breadcrumb-item>
      <el-breadcrumb-item>任务详情</el-breadcrumb-item>
    </el-breadcrumb>

    <div v-loading="loading" class="detail-content">
      <template v-if="task">
        <el-card shadow="hover" class="info-card">
          <template #header>
            <div class="card-header">
              <span>任务信息</span>
              <el-button @click="handleBack">
                <el-icon><ArrowLeft /></el-icon> 返回
              </el-button>
            </div>
          </template>

          <div class="task-header">
            <h2 class="task-title">{{ task.title }}</h2>
            <div class="task-meta">
              <span :class="['status-tag', getStatusClass(task.status)]">
                {{ getStatusLabel(task.status) }}
              </span>
              <span :class="['priority-tag', getPriorityClass(task.priority)]">
                {{ getPriorityLabel(task.priority) }}
              </span>
              <span class="type-tag">{{ getTypeLabel(task.type) }}</span>
            </div>
          </div>

          <el-descriptions :column="2" border>
            <el-descriptions-item label="任务 ID">{{ task.id }}</el-descriptions-item>
            <el-descriptions-item label="创建人">
              {{ task.creatorName }}
              <span v-if="task.creatorDepartment" class="department">
                ({{ task.creatorDepartment }})
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="执行人">
              {{ task.assigneeName }}
              <span v-if="task.assigneeDepartment" class="department">
                ({{ task.assigneeDepartment }})
              </span>
            </el-descriptions-item>
            <el-descriptions-item label="审核人">
              {{ task.reviewerName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="开始时间">{{ formatDateTime(task.startDate) }}</el-descriptions-item>
            <el-descriptions-item label="截止时间">{{ formatDateTime(task.dueDate) }}</el-descriptions-item>
            <el-descriptions-item label="预计工时">{{ task.estimatedHours || '-' }} 小时</el-descriptions-item>
            <el-descriptions-item label="实际工时">{{ task.actualHours || '-' }} 小时</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDateTime(task.createdAt) }}</el-descriptions-item>
            <el-descriptions-item label="更新时间">{{ formatDateTime(task.updatedAt) }}</el-descriptions-item>
          </el-descriptions>

          <div v-if="task.description" class="section">
            <h4><el-icon><Document /></el-icon> 任务描述</h4>
            <p class="content-text">{{ task.description }}</p>
          </div>

          <div v-if="task.tags && task.tags.length > 0" class="section">
            <h4><el-icon><Document /></el-icon> 标签</h4>
            <el-tag
              v-for="tag in task.tags"
              :key="tag"
              size="small"
              style="margin-right: 8px"
            >
              {{ tag }}
            </el-tag>
          </div>

          <div class="section">
            <h4><el-icon><Clock /></el-icon> 任务进度</h4>
            <div class="progress-section">
              <el-progress
                :percentage="task.progress"
                :stroke-width="20"
                :text-inside="true"
              />
              <div class="progress-actions">
                <el-button
                  type="primary"
                  size="small"
                  @click="handleUpdateProgress"
                  :disabled="task.status === 'completed' || task.status === 'cancelled'"
                >
                  更新进度
                </el-button>
              </div>
            </div>
          </div>

          <div v-if="showProgressSlider" class="progress-slider-section">
            <el-slider v-model="progressValue" :min="0" :max="100" :step="5" />
            <div class="slider-actions">
              <el-button size="small" @click="showProgressSlider = false">取消</el-button>
              <el-button type="primary" size="small" :loading="submitLoading" @click="confirmProgressUpdate">
                确认
              </el-button>
            </div>
          </div>

          <div class="section">
            <h4>操作</h4>
            <div class="action-buttons">
              <el-button
                v-if="task.status !== 'completed'"
                type="success"
                :icon="Check"
                @click="handleCompleteTask"
                :loading="submitLoading"
              >
                完成任务
              </el-button>
              <el-button
                v-if="task.status === 'in_progress'"
                type="warning"
                :icon="VideoPause"
                @click="handlePauseTask"
                :loading="submitLoading"
              >
                暂停任务
              </el-button>
              <el-button
                v-if="task.status === 'paused'"
                type="primary"
                :icon="VideoPlay"
                @click="handleResumeTask"
                :loading="submitLoading"
              >
                恢复任务
              </el-button>
              <el-button
                v-if="task.status !== 'completed' && task.status !== 'cancelled'"
                type="danger"
                :icon="Close"
                @click="handleCancelTask"
                :loading="submitLoading"
              >
                取消任务
              </el-button>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="logs-card">
          <template #header>
            <span><el-icon><Clock /></el-icon> 任务日志</span>
          </template>

          <el-timeline>
            <el-timeline-item
              v-for="log in taskLogs"
              :key="log.id"
              :timestamp="formatDateTime(log.createdAt)"
              placement="top"
            >
              <el-card>
                <div class="log-item">
                  <span :class="['action-tag', getActionClass(log.action)]">
                    {{ getActionLabel(log.action) }}
                  </span>
                  <span class="operator">
                    <el-icon><User /></el-icon>
                    {{ log.operatorName }}
                  </span>
                  <p class="log-content">{{ log.content || '-' }}</p>
                </div>
              </el-card>
            </el-timeline-item>
          </el-timeline>

          <div v-if="taskLogs.length === 0" class="empty-text">
            暂无日志记录
          </div>
        </el-card>

        <el-card shadow="hover" class="comments-card">
          <template #header>
            <div class="card-header">
              <span><el-icon><ChatDotRound /></el-icon> 评论</span>
              <el-button
                type="primary"
                size="small"
                @click="showCommentInput = !showCommentInput"
              >
                {{ showCommentInput ? '取消' : '添加评论' }}
              </el-button>
            </div>
          </template>

          <div v-if="showCommentInput" class="comment-input-section">
            <el-input
              v-model="commentText"
              type="textarea"
              :rows="3"
              placeholder="请输入评论内容"
              maxlength="1000"
              show-word-limit
            />
            <div class="comment-actions">
              <el-button type="primary" :loading="submitLoading" @click="handleAddComment">
                提交评论
              </el-button>
            </div>
          </div>

          <div class="comments-list">
            <div
              v-for="comment in taskComments"
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-header">
                <span class="comment-author">{{ comment.authorName }}</span>
                <span class="comment-time">{{ formatDateTime(comment.createdAt) }}</span>
              </div>
              <div class="comment-content">{{ comment.content }}</div>
            </div>
          </div>

          <div v-if="taskComments.length === 0" class="empty-text">
            暂无评论
          </div>
        </el-card>
      </template>
    </div>
  </div>
</template>

<style scoped>
.task-detail {
  padding: 0;
}

.detail-content {
  margin-top: 20px;
}

.info-card,
.logs-card,
.comments-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-header {
  margin-bottom: 20px;
}

.task-title {
  margin: 0 0 16px 0;
  font-size: 20px;
  color: #303133;
}

.task-meta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.status-tag,
.priority-tag,
.type-tag,
.action-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 13px;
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

.type-tag {
  background-color: #f0f9eb;
  color: #67c23a;
}

.action-create {
  background-color: #f4f4f5;
  color: #909399;
}

.action-update {
  background-color: #ecf5ff;
  color: #409eff;
}

.action-assign {
  background-color: #f0f9eb;
  color: #67c23a;
}

.action-progress {
  background-color: #fdf6ec;
  color: #e6a23c;
}

.action-complete {
  background-color: #e1f3d8;
  color: #67c23a;
}

.action-cancel {
  background-color: #fef0f0;
  color: #f56c6c;
}

.action-pause {
  background-color: #ebeef5;
  color: #606266;
}

.action-resume {
  background-color: #e6f7ff;
  color: #1890ff;
}

.department {
  color: #909399;
  font-size: 13px;
}

.section {
  margin-top: 24px;
}

.section h4 {
  margin-bottom: 12px;
  color: #303133;
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.content-text {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
  background-color: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
}

.progress-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-actions {
  display: flex;
  gap: 8px;
}

.progress-slider-section {
  margin-top: 16px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.slider-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.log-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.operator {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #606266;
  font-size: 14px;
}

.log-content {
  margin: 0;
  color: #606266;
  line-height: 1.6;
}

.empty-text {
  text-align: center;
  color: #909399;
  padding: 40px 0;
}

.comment-input-section {
  margin-bottom: 20px;
}

.comment-actions {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.comment-author {
  font-weight: 600;
  color: #303133;
}

.comment-time {
  font-size: 12px;
  color: #909399;
}

.comment-content {
  line-height: 1.6;
  color: #606266;
}

:deep(.el-descriptions__label) {
  width: 120px;
  font-weight: 500;
}
</style>
