<script setup lang="ts">
/**
 * 预约记录页面
 * 显示用户的所有预约记录，支持状态筛选和取消预约
 */
import { ref, computed, onMounted } from 'vue'
import { getList, cancel, type Appointment } from '@/api/appointment'

const loading = ref(false)
const appointments = ref<Appointment[]>([])
const statusFilter = ref<string>('all')
const searchKeyword = ref('')
const cancelDialogVisible = ref(false)
const currentCancelId = ref<number | null>(null)
const detailDialogVisible = ref(false)
const currentAppointment = ref<Appointment | null>(null)

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '待处理', value: 'pending' },
  { label: '已确认', value: 'confirmed' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const statusMap: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消'
}

const statusTagType = (status: string) => {
  const map: Record<string, 'warning' | 'primary' | 'success' | 'default'> = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return map[status] || 'default'
}

const filteredAppointments = computed(() => {
  let filtered = [...appointments.value]

  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(item => item.status === statusFilter.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.id?.toString().includes(keyword) ||
      item.serviceName?.toLowerCase().includes(keyword) ||
      item.merchantName?.toLowerCase().includes(keyword)
    )
  }

  return filtered.sort((a, b) => {
    return new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime()
  })
})

const canCancel = (status: string) => {
  return status === 'pending' || status === 'confirmed'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${month}/${day} ${hour}:${minute}`
}

const fetchAppointments = async () => {
  loading.value = true
  try {
    const res = await getList()
    if (res && Array.isArray(res.data)) {
      appointments.value = res.data
    } else if (Array.isArray(res)) {
      appointments.value = res
    } else {
      appointments.value = []
    }
  } catch (error) {
    console.error('获取预约列表失败', error)
    uni.showToast({
      title: '获取预约列表失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const handleDetail = (row: Appointment) => {
  currentAppointment.value = row
  detailDialogVisible.value = true
}

const handleCancel = (row: Appointment) => {
  currentCancelId.value = row.id || null
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  if (!currentCancelId.value) return
  try {
    await cancel(currentCancelId.value)
    uni.showToast({
      title: '取消预约成功',
      icon: 'success'
    })
    cancelDialogVisible.value = false
    fetchAppointments()
  } catch (error) {
    console.error('取消预约失败', error)
    uni.showToast({
      title: '取消预约失败',
      icon: 'none'
    })
  }
}

const handleCloseDetail = () => {
  detailDialogVisible.value = false
  currentAppointment.value = null
}

const stats = computed(() => ({
  total: appointments.value.length,
  pending: appointments.value.filter(a => a.status === 'pending').length,
  confirmed: appointments.value.filter(a => a.status === 'confirmed').length,
  completed: appointments.value.filter(a => a.status === 'completed').length
}))

onMounted(() => {
  fetchAppointments()
})
</script>

<template>
  <view class="user-book-page">
    <view class="page-header">
      <text class="page-title">我的预约记录</text>
      <text class="page-desc">查看和管理您的服务预约</text>
    </view>

    <view class="stats-section">
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ stats.total }}</text>
          <text class="stat-label">总预约数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value" style="color: #f59e0b;">{{ stats.pending }}</text>
          <text class="stat-label">待处理</text>
        </view>
        <view class="stat-item">
          <text class="stat-value" style="color: #3b82f6;">{{ stats.confirmed }}</text>
          <text class="stat-label">已确认</text>
        </view>
        <view class="stat-item">
          <text class="stat-value" style="color: #22c55e;">{{ stats.completed }}</text>
          <text class="stat-label">已完成</text>
        </view>
      </view>
    </view>

    <view class="filter-section">
      <view class="search-box">
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索预约编号、服务名称或商家"
        />
      </view>

      <scroll-view scroll-x class="status-scroll">
        <view class="status-tabs">
          <view
            v-for="option in statusOptions"
            :key="option.value"
            :class="['status-tab', statusFilter === option.value ? 'active' : '']"
            @click="statusFilter = option.value"
          >
            {{ option.label }}
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="appointments-content">
      <view v-if="loading" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="filteredAppointments.length === 0" class="empty-container">
        <text class="empty-text">暂无预约记录</text>
      </view>

      <view v-else class="appointments-list">
        <view
          v-for="row in filteredAppointments"
          :key="row.id"
          class="appointment-card"
        >
          <view class="appointment-header">
            <view class="appointment-info">
              <text class="service-name">{{ row.serviceName }}</text>
              <text class="merchant-name">{{ row.merchantName }}</text>
            </view>
            <uni-tag :type="statusTagType(row.status)" :text="statusMap[row.status]" size="small" />
          </view>

          <view class="appointment-body">
            <view class="info-row">
              <text class="info-label">预约时间:</text>
              <text class="info-value">{{ formatDate(row.appointmentTime) }}</text>
            </view>
            <view class="info-row" v-if="row.petName">
              <text class="info-label">预约宠物:</text>
              <text class="info-value">{{ row.petName }}</text>
            </view>
            <view class="info-row" v-if="row.notes">
              <text class="info-label">备注:</text>
              <text class="info-value">{{ row.notes }}</text>
            </view>
          </view>

          <view class="appointment-footer">
            <text class="appointment-id">预约编号：{{ row.id }}</text>
            <view class="appointment-actions">
              <button class="action-btn detail" @click="handleDetail(row)">详情</button>
              <button
                v-if="canCancel(row.status)"
                class="action-btn cancel"
                @click="handleCancel(row)"
              >
                取消
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="cancelDialogVisible" class="dialog-mask" @click="cancelDialogVisible = false">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">确认取消预约</text>
        </view>
        <view class="dialog-body">
          <text class="dialog-icon">⚠️</text>
          <text class="dialog-message">确定要取消该预约吗？</text>
          <text class="dialog-hint">此操作不可恢复</text>
        </view>
        <view class="dialog-footer">
          <button class="dialog-btn cancel" @click="cancelDialogVisible = false">取消</button>
          <button class="dialog-btn confirm" @click="confirmCancel">确认取消</button>
        </view>
      </view>
    </view>

    <view v-if="detailDialogVisible && currentAppointment" class="dialog-mask" @click="handleCloseDetail">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">预约详情</text>
          <text class="dialog-close" @click="handleCloseDetail">×</text>
        </view>
        <view class="dialog-body detail-body">
          <view class="detail-row">
            <text class="detail-label">预约编号</text>
            <text class="detail-value">#{{ currentAppointment.id }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">服务名称</text>
            <text class="detail-value">{{ currentAppointment.serviceName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">商家名称</text>
            <text class="detail-value">{{ currentAppointment.merchantName }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">预约时间</text>
            <text class="detail-value">{{ formatDate(currentAppointment.appointmentTime) }}</text>
          </view>
          <view class="detail-row">
            <text class="detail-label">预约状态</text>
            <uni-tag :type="statusTagType(currentAppointment.status)" :text="statusMap[currentAppointment.status]" />
          </view>
          <view class="detail-row" v-if="currentAppointment.notes">
            <text class="detail-label">备注</text>
            <text class="detail-value">{{ currentAppointment.notes }}</text>
          </view>
        </view>
        <view class="dialog-footer">
          <button class="dialog-btn primary" @click="handleCloseDetail">关闭</button>
          <button
            v-if="canCancel(currentAppointment.status)"
            class="dialog-btn danger"
            @click="handleCloseDetail(); handleCancel(currentAppointment)"
          >
            取消预约
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.user-book-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20rpx;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: #ffffff;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.page-desc {
  display: block;
  font-size: 26rpx;
  opacity: 0.9;
}

.stats-section {
  background-color: #ffffff;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 20rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
}

.stat-label {
  font-size: 22rpx;
  color: #999999;
}

.filter-section {
  background-color: #ffffff;
  padding: 24rpx 30rpx;
  margin-bottom: 20rpx;
}

.search-box {
  margin-bottom: 20rpx;
}

.search-input {
  padding: 20rpx 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  font-size: 26rpx;
}

.status-scroll {
  white-space: nowrap;
}

.status-tabs {
  display: inline-flex;
  gap: 16rpx;
}

.status-tab {
  display: inline-flex;
  align-items: center;
  padding: 16rpx 28rpx;
  background-color: #f7f8fa;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #666666;
  transition: all 0.3s;
}

.status-tab.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.appointments-content {
  padding: 0 30rpx;
}

.loading-container,
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.appointments-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.appointment-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.appointment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.appointment-info {
  flex: 1;
}

.service-name {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 8rpx;
}

.merchant-name {
  display: block;
  font-size: 24rpx;
  color: #999999;
}

.appointment-body {
  margin-bottom: 24rpx;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.info-label {
  font-size: 24rpx;
  color: #999999;
}

.info-value {
  font-size: 26rpx;
  color: #666666;
}

.appointment-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 24rpx;
  border-top: 1rpx solid #f0f0f0;
}

.appointment-id {
  font-size: 22rpx;
  color: #999999;
}

.appointment-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  padding: 16rpx 32rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  border: none;
}

.action-btn.detail {
  background-color: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.action-btn.cancel {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.dialog-mask {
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

.dialog-content {
  width: 90%;
  background-color: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.dialog-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.dialog-close {
  font-size: 48rpx;
  color: #999999;
  line-height: 1;
}

.dialog-body {
  padding: 32rpx;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.detail-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.detail-label {
  font-size: 26rpx;
  color: #999999;
}

.detail-value {
  font-size: 26rpx;
  color: #333333;
  font-weight: 500;
}

.dialog-icon {
  display: block;
  font-size: 80rpx;
  text-align: center;
  margin-bottom: 24rpx;
}

.dialog-message {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  text-align: center;
  margin-bottom: 12rpx;
}

.dialog-hint {
  display: block;
  font-size: 24rpx;
  color: #999999;
  text-align: center;
}

.dialog-footer {
  display: flex;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0f0f0;
  gap: 20rpx;
}

.dialog-btn {
  flex: 1;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
}

.dialog-btn.cancel,
.dialog-btn.primary {
  background-color: #f7f8fa;
  color: #666666;
}

.dialog-btn.confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.dialog-btn.danger {
  background-color: #ef4444;
  color: #ffffff;
}
</style>
