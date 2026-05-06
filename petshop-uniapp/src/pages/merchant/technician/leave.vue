<template>
  <view class="leave-page">
    <!-- 统计卡片 -->
    <view class="stats-container">
      <view class="stat-card">
        <view class="stat-info">
          <text class="stat-value">{{ stats.total }}</text>
          <text class="stat-label">总请假数</text>
        </view>
      </view>
      <view class="stat-card pending">
        <view class="stat-info">
          <text class="stat-value">{{ stats.pending }}</text>
          <text class="stat-label">待审批</text>
        </view>
      </view>
      <view class="stat-card approved">
        <view class="stat-info">
          <text class="stat-value">{{ stats.approved }}</text>
          <text class="stat-label">已批准</text>
        </view>
      </view>
      <view class="stat-card rejected">
        <view class="stat-info">
          <text class="stat-value">{{ stats.rejected }}</text>
          <text class="stat-label">已拒绝</text>
        </view>
      </view>
    </view>

    <!-- 筛选栏 -->
    <view class="filter-container">
      <view class="search-box">
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索技师/请假原因"
          confirm-type="search"
          @confirm="handleSearch"
        />
      </view>
      <view class="filter-tabs">
        <view
          v-for="item in statusOptions"
          :key="item.value"
          :class="['tab-item', searchStatus === item.value ? 'active' : '']"
          @click="handleStatusChange(item.value)"
        >
          {{ item.label }}
        </view>
      </view>
    </view>

    <!-- 添加请假按钮 -->
    <view class="action-bar">
      <button class="add-btn" @click="handleAddLeave">
        <text class="btn-icon">+</text>
        <text>添加请假</text>
      </button>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 空状态 -->
    <view v-else-if="!leaveList.length" class="empty-state">
      <text class="empty-icon">📋</text>
      <text class="empty-text">暂无请假数据</text>
    </view>

    <!-- 请假列表 -->
    <view v-else class="leave-list">
      <view
        v-for="leave in paginatedLeaves"
        :key="leave.id"
        class="leave-item"
        @click="handleLeaveClick(leave)"
      >
        <view class="leave-header">
          <view class="leave-info">
            <text class="tech-name">{{ leave.technicianName }}</text>
            <view class="leave-badges">
              <view :class="['badge', getLeaveTypeClass(leave.leaveType)]">
                {{ getLeaveTypeLabel(leave.leaveType) }}
              </view>
              <view :class="['badge', getStatusClass(leave.status)]">
                {{ getStatusLabel(leave.status) }}
              </view>
            </view>
          </view>
          <text class="leave-days">{{ leave.leaveDays }}天</text>
        </view>

        <view class="leave-dates">
          <view class="date-row">
            <text class="date-label">📅</text>
            <text class="date-text">{{ leave.startDate }} 至 {{ leave.endDate }}</text>
          </view>
        </view>

        <view class="leave-reason">
          <text class="reason-label">原因：</text>
          <text class="reason-text">{{ leave.reason }}</text>
        </view>

        <view v-if="leave.status !== 'pending'" class="leave-footer">
          <text class="footer-label">审批人：</text>
          <text class="footer-text">{{ leave.approverName || '-' }}</text>
          <text class="footer-time" v-if="leave.approveTime">{{ leave.approveTime }}</text>
        </view>

        <view v-if="leave.status === 'pending'" class="leave-actions">
          <button class="action-btn reject" @click.stop="handleApproveLeave(leave, 'rejected')">
            拒绝
          </button>
          <button class="action-btn approve" @click.stop="handleApproveLeave(leave, 'approved')">
            批准
          </button>
        </view>

        <view v-if="leave.rejectReason" class="reject-reason">
          <text class="reject-label">拒绝原因：</text>
          <text class="reject-text">{{ leave.rejectReason }}</text>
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

    <!-- 添加请假弹窗 -->
    <view v-if="dialogVisible" class="dialog-overlay" @click="handleDialogClose">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">添加请假</text>
          <text class="dialog-close" @click="handleDialogClose">✕</text>
        </view>
        <view class="dialog-body">
          <view class="form-item">
            <text class="form-label">技师</text>
            <picker
              :range="technicians"
              range-key="name"
              :value="technicianPickerIndex"
              @change="handleTechnicianPickerChange"
            >
              <view class="picker-input">
                <text>{{ selectedTechnician ? selectedTechnician.name : '请选择技师' }}</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">请假类型</text>
            <picker
              :range="leaveTypeOptions"
              range-key="label"
              :value="leaveTypePickerIndex"
              @change="handleLeaveTypePickerChange"
            >
              <view class="picker-input">
                <text>{{ currentLeaveTypeLabel }}</text>
              </view>
            </picker>
          </view>
          <view class="form-row">
            <view class="form-item half">
              <text class="form-label">开始日期</text>
              <picker
                mode="date"
                :value="leaveForm.startDate"
                @change="handleStartDateChange"
              >
                <view class="picker-input">
                  <text>{{ leaveForm.startDate || '选择日期' }}</text>
                </view>
              </picker>
            </view>
            <view class="form-item half">
              <text class="form-label">结束日期</text>
              <picker
                mode="date"
                :value="leaveForm.endDate"
                @change="handleEndDateChange"
              >
                <view class="picker-input">
                  <text>{{ leaveForm.endDate || '选择日期' }}</text>
                </view>
              </picker>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">请假原因</text>
            <textarea
              v-model="leaveForm.reason"
              class="form-textarea"
              placeholder="请输入请假原因"
              maxlength="200"
            />
          </view>
        </view>
        <view class="dialog-footer">
          <button class="btn-cancel" @click="handleDialogClose">取消</button>
          <button class="btn-confirm" @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '提交中...' : '确定' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import dayjs from 'dayjs'
import type {
  TechnicianLeave,
  LeaveType,
  LeaveStatus,
  CreateLeaveParams,
  ApproveLeaveParams
} from '@/api/merchant-pms-schedule'
import {
  getLeaveList,
  createLeave,
  approveLeave,
  getLeaveStats
} from '@/api/merchant-pms-schedule'
import { getTechnicianList } from '@/api/merchant-pms'

const loading = ref(false)
const submitting = ref(false)
const leaveList = ref<TechnicianLeave[]>([])
const technicians = ref<any[]>([])
const stats = ref({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
})

const searchKeyword = ref('')
const searchStatus = ref<LeaveStatus | 'all'>('all')
const currentPage = ref(1)
const pageSize = ref(10)

const dialogVisible = ref(false)

const leaveForm = reactive({
  technicianId: undefined as number | undefined,
  leaveType: 'personal' as LeaveType,
  startDate: '',
  endDate: '',
  reason: ''
})

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '待审批', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' },
  { label: '已取消', value: 'cancelled' }
]

const leaveTypeOptions = [
  { label: '事假', value: 'personal' },
  { label: '病假', value: 'sick' },
  { label: '年假', value: 'annual' },
  { label: '其他', value: 'other' }
]

const filteredLeaves = computed(() => {
  let result = leaveList.value

  if (searchStatus.value !== 'all') {
    result = result.filter(item => item.status === searchStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item =>
      item.technicianName?.toLowerCase().includes(keyword) ||
      item.reason?.toLowerCase().includes(keyword)
    )
  }

  return result
})

const paginatedLeaves = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredLeaves.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.ceil(filteredLeaves.value.length / pageSize.value))

const technicianPickerIndex = computed(() => {
  if (!leaveForm.technicianId) return 0
  return technicians.value.findIndex(t => t.id === leaveForm.technicianId)
})

const selectedTechnician = computed(() => {
  if (!leaveForm.technicianId) return null
  return technicians.value.find(t => t.id === leaveForm.technicianId) || null
})

const leaveTypePickerIndex = computed(() => {
  return leaveTypeOptions.findIndex(l => l.value === leaveForm.leaveType)
})

const currentLeaveTypeLabel = computed(() => {
  const option = leaveTypeOptions.find(l => l.value === leaveForm.leaveType)
  return option ? option.label : '请选择类型'
})

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({ page: 1, size: 100 })
    technicians.value = res.list || []
  } catch (error) {
    console.error('获取技师列表失败:', error)
    uni.showToast({ title: '获取技师列表失败', icon: 'none' })
  }
}

const fetchLeaveList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: 1,
      size: 100
    }
    if (searchStatus.value !== 'all') {
      params.status = searchStatus.value
    }
    const res = await getLeaveList(params)
    leaveList.value = res || []
    calculateStats()
  } catch (error) {
    console.error('获取请假列表失败:', error)
    uni.showToast({ title: '获取请假列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  stats.value = {
    total: leaveList.value.length,
    pending: leaveList.value.filter(l => l.status === 'pending').length,
    approved: leaveList.value.filter(l => l.status === 'approved').length,
    rejected: leaveList.value.filter(l => l.status === 'rejected').length
  }
}

const getLeaveTypeLabel = (type: LeaveType) => {
  const map: Record<LeaveType, string> = {
    personal: '事假',
    sick: '病假',
    annual: '年假',
    other: '其他'
  }
  return map[type] || type
}

const getLeaveTypeClass = (type: LeaveType) => {
  const map: Record<LeaveType, string> = {
    personal: 'bg-blue',
    sick: 'bg-green',
    annual: 'bg-orange',
    other: 'bg-gray'
  }
  return map[type] || 'bg-gray'
}

const getStatusLabel = (status: LeaveStatus) => {
  const map: Record<LeaveStatus, string> = {
    pending: '待审批',
    approved: '已批准',
    rejected: '已拒绝',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusClass = (status: LeaveStatus) => {
  const map: Record<LeaveStatus, string> = {
    pending: 'bg-yellow',
    approved: 'bg-green',
    rejected: 'bg-red',
    cancelled: 'bg-gray'
  }
  return map[status] || 'bg-gray'
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleStatusChange = (status: string) => {
  searchStatus.value = status as LeaveStatus | 'all'
  currentPage.value = 1
}

const handleAddLeave = () => {
  Object.assign(leaveForm, {
    technicianId: undefined,
    leaveType: 'personal',
    startDate: '',
    endDate: '',
    reason: ''
  })
  dialogVisible.value = true
}

const handleDialogClose = () => {
  dialogVisible.value = false
}

const handleTechnicianPickerChange = (e: any) => {
  const index = e.detail.value
  if (index >= 0 && index < technicians.value.length) {
    leaveForm.technicianId = technicians.value[index].id
  }
}

const handleLeaveTypePickerChange = (e: any) => {
  const index = e.detail.value
  if (index >= 0 && index < leaveTypeOptions.length) {
    leaveForm.leaveType = leaveTypeOptions[index].value as LeaveType
  }
}

const handleStartDateChange = (e: any) => {
  leaveForm.startDate = e.detail.value
}

const handleEndDateChange = (e: any) => {
  leaveForm.endDate = e.detail.value
}

const handleSubmit = async () => {
  if (!leaveForm.technicianId) {
    uni.showToast({ title: '请选择技师', icon: 'none' })
    return
  }
  if (!leaveForm.startDate || !leaveForm.endDate) {
    uni.showToast({ title: '请选择日期', icon: 'none' })
    return
  }

  try {
    submitting.value = true
    const data: CreateLeaveParams = {
      technicianId: leaveForm.technicianId!,
      leaveType: leaveForm.leaveType,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate,
      reason: leaveForm.reason
    }
    await createLeave(data)
    uni.showToast({ title: '创建成功', icon: 'success' })
    dialogVisible.value = false
    fetchLeaveList()
  } catch (error: any) {
    console.error('创建请假失败:', error)
    uni.showToast({ title: error.message || '创建失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const handleApproveLeave = async (leave: TechnicianLeave, status: 'approved' | 'rejected') => {
  if (status === 'rejected') {
    const { content } = await new Promise<{ content?: string }>((resolve) => {
      uni.showModal({
        title: '拒绝原因',
        editable: true,
        placeholderText: '请输入拒绝原因',
        success: (res) => {
          if (res.confirm) {
            resolve({ content: res.content })
          } else {
            resolve({})
          }
        }
      })
    })

    if (!content) {
      uni.showToast({ title: '请输入拒绝原因', icon: 'none' })
      return
    }

    try {
      await approveLeave(leave.id, { status, rejectReason: content })
      uni.showToast({ title: '已拒绝', icon: 'success' })
      fetchLeaveList()
    } catch (error: any) {
      console.error('拒绝失败:', error)
      uni.showToast({ title: error.message || '拒绝失败', icon: 'none' })
    }
  } else {
    try {
      await approveLeave(leave.id, { status })
      uni.showToast({ title: '已批准', icon: 'success' })
      fetchLeaveList()
    } catch (error: any) {
      console.error('批准失败:', error)
      uni.showToast({ title: error.message || '批准失败', icon: 'none' })
    }
  }
}

const handleLeaveClick = (leave: TechnicianLeave) => {
  // 查看详情
  uni.showModal({
    title: '请假详情',
    content: `技师：${leave.technicianName}\n类型：${getLeaveTypeLabel(leave.leaveType)}\n时间：${leave.startDate} 至 ${leave.endDate}\n天数：${leave.leaveDays}天\n原因：${leave.reason}\n状态：${getStatusLabel(leave.status)}`,
    showCancel: false
  })
}

const handlePageChange = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchLeaveList()
})
</script>

<style scoped lang="scss">
.leave-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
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
  &.approved { background: linear-gradient(135deg, #e6ffed, #fff); }
  &.rejected { background: linear-gradient(135deg, #ffe6e6, #fff); }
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

.search-box {
  margin-bottom: 20rpx;
}

.search-input {
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  font-size: 28rpx;
  color: #333;
}

.filter-tabs {
  display: flex;
  gap: 16rpx;
  overflow-x: auto;
  white-space: nowrap;
}

.tab-item {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s;

  &.active {
    background: #1989fa;
    color: #fff;
  }
}

.action-bar {
  margin-bottom: 20rpx;
}

.add-btn {
  background: #1989fa;
  color: #fff;
  border: none;
  border-radius: 12rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  width: 100%;
}

.btn-icon {
  font-size: 36rpx;
  font-weight: 600;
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

.leave-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.leave-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.leave-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.leave-info {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.tech-name {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.leave-badges {
  display: flex;
  gap: 12rpx;
}

.badge {
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;

  &.bg-blue { background: #e3f2fd; color: #1976d2; }
  &.bg-green { background: #e8f5e9; color: #388e3c; }
  &.bg-orange { background: #fff3e0; color: #f57c00; }
  &.bg-gray { background: #f5f5f5; color: #666; }
  &.bg-yellow { background: #fff3e0; color: #f57c00; }
  &.bg-red { background: #ffebee; color: #d32f2f; }
}

.leave-days {
  font-size: 28rpx;
  font-weight: 600;
  color: #1989fa;
}

.leave-dates {
  margin-bottom: 16rpx;
}

.date-row {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.date-label {
  font-size: 28rpx;
}

.date-text {
  font-size: 26rpx;
  color: #666;
}

.leave-reason {
  margin-bottom: 16rpx;
}

.reason-label {
  font-size: 26rpx;
  color: #666;
  font-weight: 500;
}

.reason-text {
  font-size: 26rpx;
  color: #333;
}

.leave-footer {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.footer-label,
.footer-text {
  font-size: 24rpx;
  color: #999;
}

.footer-time {
  font-size: 24rpx;
  color: #ccc;
  margin-left: auto;
}

.leave-actions {
  display: flex;
  gap: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.action-btn {
  flex: 1;
  padding: 16rpx;
  border-radius: 8rpx;
  font-size: 28rpx;
  border: none;

  &.approve {
    background: #07c160;
    color: #fff;
  }

  &.reject {
    background: #fa5151;
    color: #fff;
  }
}

.reject-reason {
  margin-top: 16rpx;
  padding: 16rpx;
  background: #ffebee;
  border-radius: 8rpx;
}

.reject-label {
  font-size: 24rpx;
  color: #d32f2f;
  font-weight: 500;
}

.reject-text {
  font-size: 24rpx;
  color: #666;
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

.form-item {
  margin-bottom: 32rpx;

  &.half {
    width: 48%;
  }
}

.form-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 16rpx;
  font-weight: 500;
}

.picker-input,
.form-textarea {
  background: #f5f5f5;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  padding: 20rpx;
  font-size: 28rpx;
  color: #333;
}

.form-textarea {
  width: 100%;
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
