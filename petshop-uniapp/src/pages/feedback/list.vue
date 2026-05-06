<template>
  <view class="feedback-list-page">
    <!-- 筛选区域 -->
    <view class="filter-section">
      <view class="filter-row">
        <text class="filter-label">类型：</text>
        <scroll-view class="filter-scroll" scroll-x>
          <view class="filter-options">
            <view
              v-for="option in typeOptions"
              :key="option.value"
              class="filter-option"
              :class="{ 'filter-option-active': filters.type === option.value }"
              @click="selectType(option.value)"
            >
              {{ option.label }}
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="filter-row">
        <text class="filter-label">状态：</text>
        <scroll-view class="filter-scroll" scroll-x>
          <view class="filter-options">
            <view
              v-for="option in statusOptions"
              :key="option.value"
              class="filter-option"
              :class="{ 'filter-option-active': filters.status === option.value }"
              @click="selectStatus(option.value)"
            >
              {{ option.label }}
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="filter-row">
        <text class="filter-label">优先级：</text>
        <scroll-view class="filter-scroll" scroll-x>
          <view class="filter-options">
            <view
              v-for="option in priorityOptions"
              :key="option.value"
              class="filter-option"
              :class="{ 'filter-option-active': filters.priority === option.value }"
              @click="selectPriority(option.value)"
            >
              {{ option.label }}
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="filter-row">
        <text class="filter-label">排序：</text>
        <scroll-view class="filter-scroll" scroll-x>
          <view class="filter-options">
            <view
              v-for="option in sortOptions"
              :key="option.value"
              class="filter-option"
              :class="{ 'filter-option-active': filters.sortBy === option.value }"
              @click="selectSort(option.value)"
            >
              {{ option.label }}
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 反馈列表 -->
    <view class="feedback-list">
      <view
        v-for="item in feedbackList"
        :key="item.id"
        class="feedback-item"
        @click="viewDetail(item.id)"
      >
        <view class="feedback-header">
          <view class="feedback-type">
            <text class="type-icon">{{ getTypeIcon(item.type) }}</text>
            <text class="type-text">{{ getTypeLabel(item.type) }}</text>
          </view>
          <view class="feedback-meta">
            <text class="meta-time">{{ formatTime(item.createdAt) }}</text>
          </view>
        </view>

        <view class="feedback-content">
          <text class="content-text">{{ item.content }}</text>
        </view>

        <view class="feedback-footer">
          <view class="feedback-rating" v-if="item.rating">
            <text class="rating-icon">⭐</text>
            <text class="rating-value">{{ item.rating }}</text>
          </view>
          <view class="feedback-status">
            <view
              class="status-tag"
              :class="`status-tag-${item.status}`"
            >
              {{ getStatusLabel(item.status) }}
            </view>
            <view
              class="priority-tag"
              :class="`priority-tag-${item.priority}`"
            >
              {{ getPriorityLabel(item.priority) }}
            </view>
          </view>
        </view>

        <view class="feedback-handler" v-if="item.handlerName">
          <text class="handler-label">处理人：</text>
          <text class="handler-name">{{ item.handlerName }}</text>
        </view>

        <view class="feedback-actions">
          <button
            v-if="item.status === 'pending'"
            class="action-btn action-btn-primary"
            size="mini"
            @click.stop="processFeedback(item)"
          >
            处理
          </button>
          <button
            v-if="item.status === 'processing'"
            class="action-btn action-btn-success"
            size="mini"
            @click.stop="resolveFeedback(item)"
          >
            解决
          </button>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="!loading && feedbackList.length === 0" class="empty-state">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无反馈</text>
      </view>

      <!-- 加载更多 -->
      <view v-if="loading" class="loading-state">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-if="!hasMore && feedbackList.length > 0" class="no-more-state">
        <text class="no-more-text">没有更多了</text>
      </view>
    </view>

    <!-- 处理弹窗 -->
    <view v-if="showProcessModal" class="modal-overlay" @click="closeProcessModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">处理反馈</text>
        </view>
        <view class="modal-body">
          <view class="modal-form-item">
            <text class="form-label">状态</text>
            <picker
              :range="statusOptions"
              range-key="label"
              :value="processForm.statusIndex"
              @change="onStatusChange"
            >
              <view class="picker-value">
                {{ statusOptions[processForm.statusIndex]?.label }}
              </view>
            </picker>
          </view>
          <view class="modal-form-item">
            <text class="form-label">优先级</text>
            <picker
              :range="priorityOptions"
              range-key="label"
              :value="processForm.priorityIndex"
              @change="onPriorityChange"
            >
              <view class="picker-value">
                {{ priorityOptions[processForm.priorityIndex]?.label }}
              </view>
            </picker>
          </view>
          <view class="modal-form-item">
            <text class="form-label">备注</text>
            <textarea
              v-model="processForm.remark"
              class="remark-input"
              placeholder="处理备注（选填）"
              maxlength="200"
            />
          </view>
        </view>
        <view class="modal-footer">
          <button class="modal-btn modal-btn-cancel" @click="closeProcessModal">取消</button>
          <button class="modal-btn modal-btn-confirm" @click="confirmProcess">确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  getFeedbackList,
  updateFeedbackStatus,
  type Feedback,
  type FeedbackStatus,
  type FeedbackPriority,
  type FeedbackType
} from '@/api/feedback'

interface FilterOptions {
  value: string
  label: string
}

const typeOptions: FilterOptions[] = [
  { value: '', label: '全部' },
  { value: 'bug', label: '问题' },
  { value: 'suggestion', label: '建议' },
  { value: 'other', label: '其他' }
]

const statusOptions: FilterOptions[] = [
  { value: '', label: '全部' },
  { value: 'pending', label: '待处理' },
  { value: 'processing', label: '处理中' },
  { value: 'resolved', label: '已解决' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'closed', label: '已关闭' }
]

const priorityOptions: FilterOptions[] = [
  { value: '', label: '全部' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
  { value: 'critical', label: '紧急' }
]

const sortOptions: FilterOptions[] = [
  { value: 'createdAt', label: '按时间' },
  { value: 'priority', label: '按优先级' },
  { value: 'status', label: '按状态' }
]

const filters = reactive({
  type: '',
  status: '',
  priority: '',
  sortBy: 'createdAt',
  order: 'desc' as 'asc' | 'desc',
  page: 1,
  pageSize: 20
})

const feedbackList = ref<Feedback[]>([])
const loading = ref(false)
const hasMore = ref(true)
const showProcessModal = ref(false)
const currentFeedback = ref<Feedback | null>(null)

const processForm = reactive({
  statusIndex: 1,
  priorityIndex: 2,
  remark: ''
})

onMounted(() => {
  loadFeedbackList()
})

const loadFeedbackList = async () => {
  if (loading.value) return

  loading.value = true
  try {
    const list = await getFeedbackList({
      page: filters.page,
      pageSize: filters.pageSize,
      type: filters.type as FeedbackType | undefined,
      status: filters.status as FeedbackStatus | undefined,
      priority: filters.priority as FeedbackPriority | undefined,
      sortBy: filters.sortBy as any,
      order: filters.order
    })

    if (list.length < filters.pageSize) {
      hasMore.value = false
    }

    if (filters.page === 1) {
      feedbackList.value = list
    } else {
      feedbackList.value = [...feedbackList.value, ...list]
    }
  } catch (error: any) {
    console.error('加载反馈列表失败:', error)
    uni.showToast({
      title: error?.message || '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const selectType = (value: string) => {
  filters.type = value
  filters.page = 1
  feedbackList.value = []
  hasMore.value = true
  loadFeedbackList()
}

const selectStatus = (value: string) => {
  filters.status = value
  filters.page = 1
  feedbackList.value = []
  hasMore.value = true
  loadFeedbackList()
}

const selectPriority = (value: string) => {
  filters.priority = value
  filters.page = 1
  feedbackList.value = []
  hasMore.value = true
  loadFeedbackList()
}

const selectSort = (value: string) => {
  filters.sortBy = value
  filters.page = 1
  feedbackList.value = []
  hasMore.value = true
  loadFeedbackList()
}

const getTypeIcon = (type: FeedbackType): string => {
  const icons: Record<FeedbackType, string> = {
    bug: '🐛',
    suggestion: '💡',
    other: '💬'
  }
  return icons[type] || '💬'
}

const getTypeLabel = (type: FeedbackType): string => {
  const labels: Record<FeedbackType, string> = {
    bug: '问题反馈',
    suggestion: '功能建议',
    other: '其他'
  }
  return labels[type] || '其他'
}

const getStatusLabel = (status: FeedbackStatus): string => {
  const labels: Record<FeedbackStatus, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    rejected: '已拒绝',
    closed: '已关闭'
  }
  return labels[status] || '未知'
}

const getPriorityLabel = (priority: FeedbackPriority): string => {
  const labels: Record<FeedbackPriority, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '紧急'
  }
  return labels[priority] || '未知'
}

const formatTime = (timeStr: string): string => {
  const date = new Date(timeStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return `${minutes}分钟前`
    }
    return `${hours}小时前`
  } else if (days === 1) {
    return '昨天'
  } else if (days < 7) {
    return `${days}天前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

const viewDetail = (id: number) => {
  uni.showToast({
    title: '查看详情功能开发中',
    icon: 'none'
  })
}

const processFeedback = (item: Feedback) => {
  currentFeedback.value = item
  processForm.statusIndex = 1
  processForm.priorityIndex = item.priority === 'high' ? 3 : 2
  processForm.remark = ''
  showProcessModal.value = true
}

const resolveFeedback = async (item: Feedback) => {
  try {
    await updateFeedbackStatus({
      feedbackId: item.id,
      status: 'resolved',
      remark: '已解决'
    })

    uni.showToast({
      title: '已标记为已解决',
      icon: 'success'
    })

    loadFeedbackList()
  } catch (error: any) {
    uni.showToast({
      title: error?.message || '操作失败',
      icon: 'none'
    })
  }
}

const closeProcessModal = () => {
  showProcessModal.value = false
  currentFeedback.value = null
}

const onStatusChange = (e: any) => {
  processForm.statusIndex = e.detail.value
}

const onPriorityChange = (e: any) => {
  processForm.priorityIndex = e.detail.value
}

const confirmProcess = async () => {
  if (!currentFeedback.value) return

  try {
    const status = statusOptions[processForm.statusIndex]?.value as FeedbackStatus
    const priority = priorityOptions[processForm.priorityIndex]?.value as FeedbackPriority

    await updateFeedbackStatus({
      feedbackId: currentFeedback.value.id,
      status,
      remark: processForm.remark || undefined
    })

    uni.showToast({
      title: '处理成功',
      icon: 'success'
    })

    closeProcessModal()
    loadFeedbackList()
  } catch (error: any) {
    uni.showToast({
      title: error?.message || '操作失败',
      icon: 'none'
    })
  }
}
</script>

<style scoped lang="scss">
.feedback-list-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20px;
}

.filter-section {
  background-color: #ffffff;
  padding: 16px;
  margin-bottom: 12px;
}

.filter-row {
  display: flex;
  align-items: center;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.filter-label {
  font-size: 14px;
  color: #666666;
  min-width: 50px;
  flex-shrink: 0;
}

.filter-scroll {
  flex: 1;
  white-space: nowrap;
}

.filter-options {
  display: inline-flex;
  gap: 8px;
}

.filter-option {
  display: inline-block;
  padding: 6px 12px;
  font-size: 13px;
  color: #666666;
  background-color: #f7f8fa;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &-active {
    color: #ffffff;
    background-color: #1989fa;
  }
}

.feedback-list {
  padding: 0 12px;
}

.feedback-item {
  background-color: #ffffff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;

  &:active {
    background-color: #f9f9f9;
  }
}

.feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.feedback-type {
  display: flex;
  align-items: center;
  gap: 6px;

  .type-icon {
    font-size: 16px;
  }

  .type-text {
    font-size: 14px;
    font-weight: 600;
    color: #333333;
  }
}

.feedback-meta {
  .meta-time {
    font-size: 12px;
    color: #999999;
  }
}

.feedback-content {
  margin-bottom: 12px;

  .content-text {
    display: block;
    font-size: 14px;
    color: #666666;
    line-height: 1.6;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}

.feedback-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.feedback-rating {
  display: flex;
  align-items: center;
  gap: 4px;

  .rating-icon {
    font-size: 14px;
  }

  .rating-value {
    font-size: 14px;
    color: #ff9900;
    font-weight: 600;
  }
}

.feedback-status {
  display: flex;
  gap: 8px;
}

.status-tag {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
  font-weight: 500;

  &-pending {
    background-color: #ff9900;
    color: #ffffff;
  }

  &-processing {
    background-color: #1989fa;
    color: #ffffff;
  }

  &-resolved {
    background-color: #07c160;
    color: #ffffff;
  }

  &-rejected {
    background-color: #ff4d4f;
    color: #ffffff;
  }

  &-closed {
    background-color: #999999;
    color: #ffffff;
  }
}

.priority-tag {
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
  font-weight: 500;

  &-low {
    background-color: #f0f0f0;
    color: #666666;
  }

  &-medium {
    background-color: #e6f7ff;
    color: #1989fa;
  }

  &-high {
    background-color: #fff7e6;
    color: #ff9900;
  }

  &-critical {
    background-color: #fff1f0;
    color: #ff4d4f;
  }
}

.feedback-handler {
  font-size: 12px;
  color: #999999;
  margin-bottom: 8px;

  .handler-label {
    margin-right: 4px;
  }

  .handler-name {
    color: #666666;
    font-weight: 500;
  }
}

.feedback-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.action-btn {
  min-width: 60px;
  height: 30px;
  line-height: 30px;
  font-size: 13px;
  border-radius: 15px;
  padding: 0 16px;

  &-primary {
    background-color: #1989fa;
    color: #ffffff;
  }

  &-success {
    background-color: #07c160;
    color: #ffffff;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;

  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }

  .empty-text {
    font-size: 16px;
    color: #999999;
  }
}

.loading-state,
.no-more-state {
  text-align: center;
  padding: 20px;

  .loading-text,
  .no-more-text {
    font-size: 14px;
    color: #999999;
  }
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 90%;
  max-width: 400px;
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #eeeeee;

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    color: #333333;
  }
}

.modal-body {
  padding: 20px;
}

.modal-form-item {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }

  .form-label {
    display: block;
    font-size: 14px;
    color: #666666;
    margin-bottom: 8px;
  }

  .picker-value {
    padding: 12px;
    background-color: #f7f8fa;
    border-radius: 8px;
    font-size: 14px;
    color: #333333;
  }

  .remark-input {
    width: 100%;
    min-height: 80px;
    padding: 12px;
    font-size: 14px;
    color: #333333;
    background-color: #f7f8fa;
    border-radius: 8px;
    border: 1px solid #eeeeee;
    box-sizing: border-box;
  }
}

.modal-footer {
  display: flex;
  padding: 16px 20px;
  border-top: 1px solid #eeeeee;
  gap: 12px;
}

.modal-btn {
  flex: 1;
  height: 44px;
  font-size: 16px;
  border-radius: 22px;
  border: none;

  &-cancel {
    background-color: #f7f8fa;
    color: #666666;
  }

  &-confirm {
    background-color: #1989fa;
    color: #ffffff;
  }
}
</style>
