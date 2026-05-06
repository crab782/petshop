<template>
  <view class="complaint-page">
    <!-- 统计卡片 -->
    <view class="stats-container">
      <view class="stat-card">
        <view class="stat-info">
          <text class="stat-value">{{ stats.total }}</text>
          <text class="stat-label">总投诉</text>
        </view>
      </view>
      <view class="stat-card pending">
        <view class="stat-info">
          <text class="stat-value">{{ stats.pending }}</text>
          <text class="stat-label">待处理</text>
        </view>
      </view>
      <view class="stat-card processing">
        <view class="stat-info">
          <text class="stat-value">{{ stats.processing }}</text>
          <text class="stat-label">处理中</text>
        </view>
      </view>
      <view class="stat-card resolved">
        <view class="stat-info">
          <text class="stat-value">{{ stats.resolved }}</text>
          <text class="stat-label">已解决</text>
        </view>
      </view>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-container">
      <view class="status-tabs">
        <view
          v-for="item in statusOptions"
          :key="item.value"
          :class="['status-tab', filterStatus === item.value ? 'active' : '']"
          @click="handleStatusChange(item.value)"
        >
          {{ item.label }}
        </view>
      </view>
      <view class="type-filter">
        <picker
          :range="typeOptions"
          range-key="label"
          :value="typeIndex"
          @change="handleTypeChange"
        >
          <view class="picker-input">
            <text>{{ selectedTypeLabel }}</text>
          </view>
        </picker>
      </view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 空状态 -->
    <view v-else-if="!complaintList.length" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无投诉数据</text>
    </view>

    <!-- 投诉列表 -->
    <view v-else class="complaint-list">
      <view
        v-for="item in complaintList"
        :key="item.id"
        class="complaint-item"
        @click="handleViewDetail(item)"
      >
        <view class="complaint-header">
          <view class="complaint-info">
            <text class="complaint-no">{{ item.complaintNo }}</text>
            <view class="complaint-badges">
              <view :class="['badge', getTypeClass(item.type)]">
                {{ getTypeLabel(item.type) }}
              </view>
              <view :class="['badge', getPriorityClass(item.priority)]">
                {{ getPriorityLabel(item.priority) }}
              </view>
            </view>
          </view>
          <view :class="['status-badge', getStatusClass(item.status)]">
            {{ getStatusLabel(item.status) }}
          </view>
        </view>

        <view class="complaint-content">
          <text class="content-text">{{ item.content }}</text>
        </view>

        <view class="complaint-meta">
          <view class="meta-row">
            <text class="meta-label">用户：</text>
            <text class="meta-value">{{ item.userName }}</text>
          </view>
          <view v-if="item.serviceName" class="meta-row">
            <text class="meta-label">服务：</text>
            <text class="meta-value">{{ item.serviceName }}</text>
          </view>
          <view v-if="item.technicianName" class="meta-row">
            <text class="meta-label">技师：</text>
            <text class="meta-value">{{ item.technicianName }}</text>
          </view>
        </view>

        <view class="complaint-footer">
          <text class="create-time">{{ item.createdAt }}</text>
          <view v-if="item.status === 'pending'" class="action-btns">
            <button class="btn-process" @click.stop="handleProcess(item)">
              处理
            </button>
          </view>
        </view>
      </view>

      <!-- 分页 -->
      <view v-if="totalPages > 1" class="pagination">
        <button
          class="page-btn"
          :disabled="currentPage <= 1"
          @click="handlePageChange(currentPage - 1)"
        >
          上一页
        </button>
        <text class="page-info">第 {{ currentPage }} / {{ totalPages }} 页</text>
        <button
          class="page-btn"
          :disabled="currentPage >= totalPages"
          @click="handlePageChange(currentPage + 1)"
        >
          下一页
        </button>
      </view>
    </view>

    <!-- 处理弹窗 -->
    <view v-if="processDialogVisible" class="dialog-overlay" @click="handleDialogClose">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">处理投诉</text>
          <text class="dialog-close" @click="handleDialogClose">✕</text>
        </view>
        <view class="dialog-body">
          <view class="complaint-detail">
            <view class="detail-row">
              <text class="detail-label">投诉编号：</text>
              <text class="detail-value">{{ currentComplaint?.complaintNo }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">用户：</text>
              <text class="detail-value">{{ currentComplaint?.userName }}</text>
            </view>
            <view class="detail-row">
              <text class="detail-label">投诉内容：</text>
              <text class="detail-value">{{ currentComplaint?.content }}</text>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">处理状态</text>
            <picker
              :range="processStatusOptions"
              range-key="label"
              :value="processForm.statusIndex"
              @change="handleProcessStatusChange"
            >
              <view class="picker-input">
                <text>{{ processStatusOptions[processForm.statusIndex].label }}</text>
              </view>
            </picker>
          </view>

          <view class="form-item">
            <text class="form-label">处理结果</text>
            <textarea
              v-model="processForm.handleResult"
              class="form-textarea"
              placeholder="请输入处理结果"
              maxlength="500"
            />
          </view>

          <view class="form-item">
            <text class="form-label">补偿金额</text>
            <input
              v-model.number="processForm.compensation"
              type="number"
              class="form-input"
              placeholder="请输入补偿金额（可选）"
            />
          </view>

          <view class="form-item">
            <text class="form-label">补偿类型</text>
            <picker
              :range="compensationTypeOptions"
              range-key="label"
              :value="processForm.compensationTypeIndex"
              @change="handleCompensationTypeChange"
            >
              <view class="picker-input">
                <text>{{ compensationTypeLabel }}</text>
              </view>
            </picker>
          </view>
        </view>
        <view class="dialog-footer">
          <button class="btn-cancel" @click="handleDialogClose">取消</button>
          <button class="btn-confirm" @click="handleSubmitProcess" :disabled="submitting">
            {{ submitting ? '提交中...' : '确定' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type {
  Complaint,
  ComplaintStatus,
  ComplaintType,
  HandleComplaintParams
} from '@/api/merchant-quality'
import { getComplaintList, handleComplaint } from '@/api/merchant-quality'

const loading = ref(false)
const submitting = ref(false)
const complaintList = ref<Complaint[]>([])
const stats = ref({
  total: 0,
  pending: 0,
  processing: 0,
  resolved: 0,
  closed: 0
})

const filterStatus = ref<ComplaintStatus | 'all'>('all')
const filterType = ref<ComplaintType | 'all'>('all')
const currentPage = ref(1)
const pageSize = ref(10)

const processDialogVisible = ref(false)
const currentComplaint = ref<Complaint | null>(null)

const processForm = reactive({
  statusIndex: 1,
  handleResult: '',
  compensation: undefined as number | undefined,
  compensationTypeIndex: 0
})

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const typeOptions = [
  { label: '全部类型', value: 'all' },
  { label: '服务问题', value: 'service' },
  { label: '商品问题', value: 'product' },
  { label: '态度问题', value: 'attitude' },
  { label: '环境问题', value: 'environment' },
  { label: '其他', value: 'other' }
]

const processStatusOptions = [
  { label: '处理中', value: 'processing' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const compensationTypeOptions = [
  { label: '退款', value: 'refund' },
  { label: '优惠券', value: 'coupon' },
  { label: '积分', value: 'points' },
  { label: '其他', value: 'other' }
]

const selectedTypeLabel = computed(() => {
  if (filterType.value === 'all') return '全部类型'
  const option = typeOptions.find(t => t.value === filterType.value)
  return option ? option.label : '全部类型'
})

const typeIndex = computed(() => {
  if (filterType.value === 'all') return 0
  return typeOptions.findIndex(t => t.value === filterType.value)
})

const compensationTypeLabel = computed(() => {
  return compensationTypeOptions[processForm.compensationTypeIndex].label
})

const totalPages = computed(() => Math.ceil(complaintList.value.length / pageSize.value))

const fetchComplaintList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (filterStatus.value !== 'all') {
      params.status = filterStatus.value
    }
    if (filterType.value !== 'all') {
      params.type = filterType.value
    }

    const res = await getComplaintList(params)
    complaintList.value = res.list || []
    calculateStats()
  } catch (error) {
    console.error('获取投诉列表失败:', error)
    uni.showToast({ title: '获取投诉列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.value = {
    total: complaintList.value.length,
    pending: complaintList.value.filter(c => c.status === 'pending').length,
    processing: complaintList.value.filter(c => c.status === 'processing').length,
    resolved: complaintList.value.filter(c => c.status === 'resolved').length,
    closed: complaintList.value.filter(c => c.status === 'closed').length
  }
}

const getTypeLabel = (type: ComplaintType) => {
  const map: Record<ComplaintType, string> = {
    service: '服务问题',
    product: '商品问题',
    attitude: '态度问题',
    environment: '环境问题',
    other: '其他'
  }
  return map[type] || type
}

const getTypeClass = (type: ComplaintType) => {
  const map: Record<ComplaintType, string> = {
    service: 'bg-blue',
    product: 'bg-red',
    attitude: 'bg-orange',
    environment: 'bg-green',
    other: 'bg-gray'
  }
  return map[type] || 'bg-gray'
}

const getPriorityLabel = (priority: string) => {
  const map: Record<string, string> = {
    low: '低优先级',
    medium: '中优先级',
    high: '高优先级',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityClass = (priority: string) => {
  const map: Record<string, string> = {
    low: 'bg-gray',
    medium: 'bg-blue',
    high: 'bg-orange',
    urgent: 'bg-red'
  }
  return map[priority] || 'bg-gray'
}

const getStatusLabel = (status: ComplaintStatus) => {
  const map: Record<ComplaintStatus, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已解决',
    closed: '已关闭'
  }
  return map[status] || status
}

const getStatusClass = (status: ComplaintStatus) => {
  const map: Record<ComplaintStatus, string> = {
    pending: 'bg-yellow',
    processing: 'bg-blue',
    resolved: 'bg-green',
    closed: 'bg-gray'
  }
  return map[status] || 'bg-gray'
}

const handleStatusChange = (status: string) => {
  filterStatus.value = status as ComplaintStatus | 'all'
  currentPage.value = 1
  fetchComplaintList()
}

const handleTypeChange = (e: any) => {
  const index = e.detail.value
  if (index === 0) {
    filterType.value = 'all'
  } else {
    filterType.value = typeOptions[index].value as ComplaintType
  }
  currentPage.value = 1
  fetchComplaintList()
}

const handleProcess = (item: Complaint) => {
  currentComplaint.value = item
  processForm.statusIndex = 0
  processForm.handleResult = ''
  processForm.compensation = undefined
  processForm.compensationTypeIndex = 0
  processDialogVisible.value = true
}

const handleDialogClose = () => {
  processDialogVisible.value = false
  currentComplaint.value = null
}

const handleProcessStatusChange = (e: any) => {
  processForm.statusIndex = e.detail.value
}

const handleCompensationTypeChange = (e: any) => {
  processForm.compensationTypeIndex = e.detail.value
}

const handleSubmitProcess = async () => {
  if (!processForm.handleResult) {
    uni.showToast({ title: '请输入处理结果', icon: 'none' })
    return
  }

  try {
    submitting.value = true
    const status = processStatusOptions[processForm.statusIndex].value as ComplaintStatus
    const data: HandleComplaintParams = {
      status,
      handleResult: processForm.handleResult,
      compensation: processForm.compensation,
      compensationType: compensationTypeOptions[processForm.compensationTypeIndex].value as any
    }

    if (currentComplaint.value) {
      await handleComplaint(currentComplaint.value.id, data)
      uni.showToast({ title: '处理成功', icon: 'success' })
      handleDialogClose()
      fetchComplaintList()
    }
  } catch (error: any) {
    console.error('处理投诉失败:', error)
    uni.showToast({ title: error.message || '处理失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const handleViewDetail = (item: Complaint) => {
  uni.showModal({
    title: '投诉详情',
    content: `编号：${item.complaintNo}\n用户：${item.userName}\n类型：${getTypeLabel(item.type)}\n优先级：${getPriorityLabel(item.priority)}\n状态：${getStatusLabel(item.status)}\n内容：${item.content}`,
    showCancel: false
  })
}

const handlePageChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
    fetchComplaintList()
  }
}

onMounted(() => {
  fetchComplaintList()
})
</script>

<style scoped lang="scss">
.complaint-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
  padding-bottom: 120rpx;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.stat-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  &.pending { background: linear-gradient(135deg, #fff9e6, #fff); }
  &.processing { background: linear-gradient(135deg, #e6f7ff, #fff); }
  &.resolved { background: linear-gradient(135deg, #e6ffed, #fff); }
}

.stat-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.filter-container {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.status-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
  overflow-x: auto;
}

.status-tab {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
  font-size: 28rpx;
  color: #666;
  white-space: nowrap;

  &.active {
    background: #1989fa;
    color: #fff;
  }
}

.type-filter {
  border-top: 1rpx solid #f0f0f0;
  padding-top: 20rpx;
}

.picker-input {
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 16rpx 20rpx;
  font-size: 28rpx;
  color: #333;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.loading-text {
  color: #999;
  font-size: 28rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 100rpx 0;
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  color: #999;
  font-size: 28rpx;
}

.complaint-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.complaint-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.complaint-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.complaint-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.complaint-no {
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
}

.complaint-badges {
  display: flex;
  gap: 12rpx;
}

.badge {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;

  &.bg-blue { background: #e3f2fd; color: #1976d2; }
  &.bg-red { background: #ffebee; color: #d32f2f; }
  &.bg-orange { background: #fff3e0; color: #f57c00; }
  &.bg-green { background: #e8f5e9; color: #388e3c; }
  &.bg-gray { background: #f5f5f5; color: #666; }
  &.bg-yellow { background: #fff3e0; color: #f57c00; }
}

.status-badge {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;

  &.bg-yellow { background: #fff3e0; color: #f57c00; }
  &.bg-blue { background: #e3f2fd; color: #1976d2; }
  &.bg-green { background: #e8f5e9; color: #388e3c; }
  &.bg-gray { background: #f5f5f5; color: #666; }
}

.complaint-content {
  margin-bottom: 16rpx;
}

.content-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.complaint-meta {
  margin-bottom: 16rpx;
  padding: 16rpx;
  background: #fafafa;
  border-radius: 8rpx;
}

.meta-row {
  display: flex;
  margin-bottom: 8rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.meta-label {
  font-size: 24rpx;
  color: #999;
  min-width: 100rpx;
}

.meta-value {
  font-size: 24rpx;
  color: #333;
  flex: 1;
}

.complaint-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.create-time {
  font-size: 24rpx;
  color: #999;
}

.action-btns {
  display: flex;
  gap: 12rpx;
}

.btn-process {
  background: #1989fa;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  padding: 12rpx 32rpx;
  font-size: 28rpx;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
}

.page-btn {
  background: #1989fa;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  padding: 16rpx 32rpx;
  font-size: 28rpx;

  &:disabled {
    background: #ccc;
  }
}

.page-info {
  font-size: 26rpx;
  color: #666;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: #fff;
  border-radius: 24rpx;
  width: 90%;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.dialog-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.dialog-close {
  font-size: 40rpx;
  color: #999;
  padding: 8rpx;
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: 32rpx;
}

.complaint-detail {
  background: #f5f5f5;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 24rpx;
}

.detail-row {
  margin-bottom: 16rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.detail-label {
  font-size: 24rpx;
  color: #999;
  margin-right: 12rpx;
}

.detail-value {
  font-size: 26rpx;
  color: #333;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
}

.form-input,
.picker-input,
.form-textarea {
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #333;
  width: 100%;
}

.form-textarea {
  min-height: 160rpx;
  line-height: 1.6;
}

.dialog-footer {
  display: flex;
  gap: 20rpx;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0f0f0;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 30rpx;
  border: none;
}

.btn-cancel {
  background: #f5f5f5;
  color: #666;
}

.btn-confirm {
  background: #1989fa;
  color: #fff;

  &:disabled {
    opacity: 0.6;
  }
}
</style>
