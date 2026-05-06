<script setup lang="ts">
/**
 * 任务管理页面
 * @description 显示待办任务列表，支持任务处理、统计展示
 */

import { ref, computed, onMounted } from 'vue'
import {
  getWorkflowTasks,
  getTaskDetail,
  claimTask,
  completeTask,
  delegateTask,
  getTaskStatistics
} from '@/api/admin-workflow'
import type { WorkflowTask, TaskStatistics } from '@/api/admin-workflow'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Select from '@/components/Select.vue'
import Modal from '@/components/Modal.vue'
import Input from '@/components/Input.vue'
import Textarea from '@/components/Textarea.vue'

const loading = ref(false)
const taskList = ref<WorkflowTask[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

/**
 * 任务统计数据
 */
const statistics = ref<TaskStatistics | null>(null)

/**
 * 筛选条件
 */
const filterForm = ref({
  status: 'pending',
  workflowId: '',
  nodeId: ''
})

/**
 * 状态选项
 */
const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'completed' },
  { label: '已逾期', value: 'overdue' }
]

/**
 * 获取状态标签类型
 */
const getStatusType = (status: string) => {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'danger'> = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    overdue: 'danger'
  }
  return typeMap[status] || 'default'
}

/**
 * 获取状态文本
 */
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    overdue: '已逾期'
  }
  return textMap[status] || status
}

/**
 * 选中任务
 */
const selectedTask = ref<WorkflowTask | null>(null)
const showDetailModal = ref(false)

/**
 * 处理任务表单
 */
const showProcessModal = ref(false)
const processForm = ref({
  taskId: '',
  comment: '',
  taskData: '',
  nextNodeId: ''
})

/**
 * 转办任务表单
 */
const showDelegateModal = ref(false)
const delegateForm = ref({
  taskId: '',
  targetUserId: '',
  comment: ''
})

/**
 * 加载任务统计
 */
const loadStatistics = async () => {
  try {
    const res = await getTaskStatistics()
    statistics.value = res.data
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

/**
 * 加载任务列表
 */
const loadTaskList = async () => {
  try {
    loading.value = true
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      status: filterForm.value.status
    }
    if (filterForm.value.workflowId) {
      params.workflowId = filterForm.value.workflowId
    }
    if (filterForm.value.nodeId) {
      params.nodeId = filterForm.value.nodeId
    }

    const res = await getWorkflowTasks(params)
    taskList.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    console.error('加载任务列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 状态切换
 */
const handleStatusChange = (status: string) => {
  filterForm.value.status = status
  page.value = 1
  loadTaskList()
}

/**
 * 查看详情
 */
const handleViewDetail = async (task: WorkflowTask) => {
  try {
    const res = await getTaskDetail(task.id)
    selectedTask.value = res.data
    showDetailModal.value = true
  } catch (error) {
    console.error('加载任务详情失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  }
}

/**
 * 领取任务
 */
const handleClaimTask = async (taskId: string) => {
  try {
    await claimTask(taskId)
    uni.showToast({
      title: '领取成功',
      icon: 'success'
    })
    loadTaskList()
    loadStatistics()
  } catch (error) {
    console.error('领取任务失败:', error)
    uni.showToast({
      title: '领取失败',
      icon: 'none'
    })
  }
}

/**
 * 打开处理对话框
 */
const handleOpenProcessModal = (task: WorkflowTask) => {
  processForm.value = {
    taskId: task.id,
    comment: '',
    taskData: '',
    nextNodeId: ''
  }
  selectedTask.value = task
  showProcessModal.value = true
}

/**
 * 完成任务
 */
const handleCompleteTask = async () => {
  try {
    let taskData = {}
    if (processForm.value.taskData) {
      try {
        taskData = JSON.parse(processForm.value.taskData)
      } catch (error) {
        uni.showToast({
          title: '任务数据格式错误',
          icon: 'none'
        })
        return
      }
    }

    await completeTask(processForm.value.taskId, {
      comment: processForm.value.comment,
      taskData,
      nextNodeId: processForm.value.nextNodeId || undefined
    })

    uni.showToast({
      title: '完成成功',
      icon: 'success'
    })
    showProcessModal.value = false
    loadTaskList()
    loadStatistics()
  } catch (error) {
    console.error('完成任务失败:', error)
    uni.showToast({
      title: '完成失败',
      icon: 'none'
    })
  }
}

/**
 * 打开转办对话框
 */
const handleOpenDelegateModal = (task: WorkflowTask) => {
  delegateForm.value = {
    taskId: task.id,
    targetUserId: '',
    comment: ''
  }
  selectedTask.value = task
  showDelegateModal.value = true
}

/**
 * 转办任务
 */
const handleDelegateTask = async () => {
  if (!delegateForm.value.targetUserId) {
    uni.showToast({
      title: '请选择接收人',
      icon: 'none'
    })
    return
  }

  try {
    await delegateTask(delegateForm.value.taskId, {
      targetUserId: delegateForm.value.targetUserId,
      comment: delegateForm.value.comment
    })

    uni.showToast({
      title: '转办成功',
      icon: 'success'
    })
    showDelegateModal.value = false
    loadTaskList()
    loadStatistics()
  } catch (error) {
    console.error('转办任务失败:', error)
    uni.showToast({
      title: '转办失败',
      icon: 'none'
    })
  }
}

/**
 * 格式化时间
 */
const formatTime = (timeStr?: string) => {
  if (!timeStr) return '-'
  return timeStr
}

onMounted(() => {
  loadStatistics()
  loadTaskList()
})
</script>

<template>
  <view class="task-management-page">
    <!-- 统计卡片 -->
    <view class="statistics-section">
      <view class="statistics-grid">
        <Card class="stat-card" :class="{ 'stat-card-active': filterForm.status === 'pending' }">
          <view class="stat-content" @click="handleStatusChange('pending')">
            <view class="stat-icon">⏳</view>
            <view class="stat-info">
              <view class="stat-label">待处理</view>
              <view class="stat-value">{{ statistics?.pendingCount || 0 }}</view>
            </view>
          </view>
        </Card>
        <Card class="stat-card" :class="{ 'stat-card-active': filterForm.status === 'processing' }">
          <view class="stat-content" @click="handleStatusChange('processing')">
            <view class="stat-icon">🔄</view>
            <view class="stat-info">
              <view class="stat-label">处理中</view>
              <view class="stat-value">{{ statistics?.processingCount || 0 }}</view>
            </view>
          </view>
        </Card>
        <Card class="stat-card" :class="{ 'stat-card-active': filterForm.status === 'completed' }">
          <view class="stat-content" @click="handleStatusChange('completed')">
            <view class="stat-icon">✅</view>
            <view class="stat-info">
              <view class="stat-label">已完成</view>
              <view class="stat-value">{{ statistics?.completedCount || 0 }}</view>
            </view>
          </view>
        </Card>
        <Card class="stat-card" :class="{ 'stat-card-active': filterForm.status === 'overdue' }">
          <view class="stat-content" @click="handleStatusChange('overdue')">
            <view class="stat-icon">⚠️</view>
            <view class="stat-info">
              <view class="stat-label">已逾期</view>
              <view class="stat-value">{{ statistics?.overdueCount || 0 }}</view>
            </view>
          </view>
        </Card>
      </view>
    </view>

    <!-- 任务列表 -->
    <view class="task-list">
      <view
        v-for="task in taskList"
        :key="task.id"
        class="task-card"
        @click="handleViewDetail(task)"
      >
        <view class="task-header">
          <text class="task-title">{{ task.title }}</text>
          <Badge :type="getStatusType(task.status)">
            {{ getStatusText(task.status) }}
          </Badge>
        </view>
        <view class="task-content">
          <view class="task-row">
            <text class="task-label">流程:</text>
            <text class="task-value">{{ task.workflowName }}</text>
          </view>
          <view class="task-row">
            <text class="task-label">节点:</text>
            <text class="task-value">{{ task.nodeName }}</text>
          </view>
          <view class="task-row">
            <text class="task-label">处理人:</text>
            <text class="task-value">{{ task.assigneeName || '未分配' }}</text>
          </view>
          <view class="task-row">
            <text class="task-label">创建时间:</text>
            <text class="task-value">{{ formatTime(task.createdAt) }}</text>
          </view>
          <view v-if="task.dueAt" class="task-row">
            <text class="task-label">截止时间:</text>
            <text :class="['task-value', task.status === 'overdue' ? 'overdue-text' : '']">
              {{ formatTime(task.dueAt) }}
            </text>
          </view>
        </view>
        <view class="task-actions" @click.stop>
          <Button
            v-if="task.status === 'pending' && !task.assigneeId"
            type="primary"
            size="small"
            @click="handleClaimTask(task.id)"
          >
            领取
          </Button>
          <Button
            v-if="task.status === 'pending' || task.status === 'processing'"
            type="success"
            size="small"
            @click="handleOpenProcessModal(task)"
          >
            处理
          </Button>
          <Button
            v-if="task.status === 'pending' && task.assigneeId"
            type="warning"
            size="small"
            @click="handleOpenDelegateModal(task)"
          >
            转办
          </Button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="taskList.length === 0 && !loading" class="empty-state">
        <text class="empty-text">暂无任务</text>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-more">
      <text>加载中...</text>
    </view>

    <!-- 详情对话框 -->
    <Modal v-model:visible="showDetailModal" title="任务详情" width="90%">
      <view v-if="selectedTask" class="detail-content">
        <view class="detail-item">
          <text class="detail-label">任务标题:</text>
          <text class="detail-value">{{ selectedTask.title }}</text>
        </view>
        <view class="detail-item" v-if="selectedTask.description">
          <text class="detail-label">任务描述:</text>
          <text class="detail-value">{{ selectedTask.description }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">状态:</text>
          <Badge :type="getStatusType(selectedTask.status)">
            {{ getStatusText(selectedTask.status) }}
          </Badge>
        </view>
        <view class="detail-item">
          <text class="detail-label">流程:</text>
          <text class="detail-value">{{ selectedTask.workflowName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">节点:</text>
          <text class="detail-value">{{ selectedTask.nodeName }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">处理人:</text>
          <text class="detail-value">{{ selectedTask.assigneeName || '未分配' }}</text>
        </view>
        <view class="detail-item">
          <text class="detail-label">创建时间:</text>
          <text class="detail-value">{{ selectedTask.createdAt }}</text>
        </view>
        <view class="detail-item" v-if="selectedTask.dueAt">
          <text class="detail-label">截止时间:</text>
          <text :class="['detail-value', selectedTask.status === 'overdue' ? 'overdue-text' : '']">
            {{ selectedTask.dueAt }}
          </text>
        </view>
        <view class="detail-item" v-if="selectedTask.completedAt">
          <text class="detail-label">完成时间:</text>
          <text class="detail-value">{{ selectedTask.completedAt }}</text>
        </view>
        <view class="detail-item" v-if="selectedTask.taskData">
          <text class="detail-label">任务数据:</text>
          <text class="detail-value">{{ JSON.stringify(selectedTask.taskData) }}</text>
        </view>
      </view>
    </Modal>

    <!-- 处理任务对话框 -->
    <Modal v-model:visible="showProcessModal" title="处理任务" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">处理意见</text>
          <Textarea v-model="processForm.comment" placeholder="请输入处理意见" :rows="3" />
        </view>
        <view class="form-item">
          <text class="form-label">任务数据 (JSON)</text>
          <Textarea v-model="processForm.taskData" placeholder='例如：{"approved": true}' :rows="4" />
        </view>
        <view class="form-item">
          <text class="form-label">下一节点 ID</text>
          <Input v-model="processForm.nextNodeId" placeholder="可选，留空自动流转" />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showProcessModal = false">取消</Button>
        <Button type="success" @click="handleCompleteTask">完成</Button>
      </view>
    </Modal>

    <!-- 转办任务对话框 -->
    <Modal v-model:visible="showDelegateModal" title="转办任务" width="90%">
      <view class="form-content">
        <view class="form-item">
          <text class="form-label">接收人 ID *</text>
          <Input v-model="delegateForm.targetUserId" placeholder="请输入接收人 ID" />
        </view>
        <view class="form-item">
          <text class="form-label">转办说明</text>
          <Textarea v-model="delegateForm.comment" placeholder="请输入转办说明" :rows="3" />
        </view>
      </view>
      <view class="modal-footer">
        <Button type="default" @click="showDelegateModal = false">取消</Button>
        <Button type="warning" @click="handleDelegateTask">转办</Button>
      </view>
    </Modal>
  </view>
</template>

<style scoped>
.task-management-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 统计区域 */
.statistics-section {
  margin-bottom: 24rpx;
}

.statistics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.stat-card {
  background-color: #ffffff;
  transition: all 0.3s ease;
}

.stat-card-active {
  border: 2rpx solid #1989fa;
  box-shadow: 0 4rpx 12rpx rgba(25, 137, 250, 0.2);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 24rpx;
}

.stat-icon {
  font-size: 56rpx;
  line-height: 1;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999999;
}

.stat-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
}

/* 任务列表 */
.task-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.task-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.task-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.task-content {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.task-row {
  display: flex;
  gap: 16rpx;
}

.task-label {
  font-size: 28rpx;
  color: #999999;
  min-width: 160rpx;
}

.task-value {
  font-size: 28rpx;
  color: #333333;
  flex: 1;
}

.overdue-text {
  color: #ef4444;
  font-weight: 500;
}

.task-actions {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 80rpx 24rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载状态 */
.loading-more {
  text-align: center;
  padding: 24rpx;
  color: #999999;
  font-size: 28rpx;
}

/* 详情内容 */
.detail-content {
  padding: 24rpx 0;
}

.detail-item {
  margin-bottom: 24rpx;
}

.detail-label {
  display: block;
  font-size: 28rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.detail-value {
  font-size: 28rpx;
  color: #333333;
  word-break: break-all;
}

.overdue-text {
  color: #ef4444;
  font-weight: 500;
}

/* 表单内容 */
.form-content {
  padding: 24rpx 0;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 12rpx;
  font-weight: 500;
}

/* 对话框底部 */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #e0e0e0;
}
</style>
