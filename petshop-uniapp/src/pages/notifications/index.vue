<script setup lang="ts">
/**
 * 通知列表页面
 * 显示系统通知列表，区分已读/未读状态，支持标记已读和删除
 */
import { ref, computed, onMounted } from 'vue'
import { getList, markAsRead, markAllAsRead, deleteNotification, type Notification } from '@/api/notification'

const loading = ref(false)
const activeTab = ref('all')
const readFilter = ref('all')
const notificationList = ref<Notification[]>([])
const detailDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void> | null)>(null as any)
const currentNotification = ref<Notification | null>(null)

const unreadCount = computed(() => {
  return notificationList.value.filter(item => !item.isRead).length
})

const filteredList = computed(() => {
  let list = notificationList.value

  if (activeTab.value !== 'all') {
    list = list.filter(item => item.type === activeTab.value)
  }

  if (readFilter.value === 'unread') {
    list = list.filter(item => !item.isRead)
  } else if (readFilter.value === 'read') {
    list = list.filter(item => item.isRead)
  }

  return list
})

const notificationTypes = [
  { value: 'all', label: '全部' },
  { value: 'system', label: '系统通知', icon: '📢', color: '#3b82f6' },
  { value: 'order', label: '订单通知', icon: '🛒', color: '#22c55e' },
  { value: 'appointment', label: '预约通知', icon: '📅', color: '#f59e0b' },
  { value: 'review', label: '评价通知', icon: '💬', color: '#ef4444' }
]

const getTypeLabel = (type: string) => {
  const item = notificationTypes.find(t => t.value === type)
  return item?.label || type
}

const getTypeIcon = (type: string) => {
  const item = notificationTypes.find(t => t.value === type)
  return item?.icon || '📢'
}

const getTypeColor = (type: string) => {
  const item = notificationTypes.find(t => t.value === type)
  return item?.color || '#3b82f6'
}

const fetchNotifications = async () => {
  try {
    loading.value = true
    const res = await getList()
    notificationList.value = res || []
  } catch (error) {
    console.error('获取通知列表失败', error)
    uni.showToast({
      title: '获取通知列表失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const showConfirmDialog = (title: string, message: string, action: () => Promise<void>) => {
  confirmDialogTitle.value = title
  confirmDialogMessage.value = message
  confirmDialogAction.value = action
  confirmDialogVisible.value = true
}

const handleConfirmAction = async () => {
  if (confirmDialogAction.value) {
    await confirmDialogAction.value()
  }
  confirmDialogVisible.value = false
}

const handleViewDetail = async (row: Notification) => {
  if (!row.isRead && row.id) {
    try {
      await markAsRead(row.id)
      row.isRead = true
    } catch (error) {
      console.error('标记已读失败', error)
    }
  }
  currentNotification.value = row
  detailDialogVisible.value = true
}

const handleMarkAsRead = async (row: Notification) => {
  if (!row.id) return
  try {
    await markAsRead(row.id)
    row.isRead = true
    uni.showToast({
      title: '已标记为已读',
      icon: 'success'
    })
  } catch (error) {
    console.error('操作失败', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

const handleDelete = async (row: Notification) => {
  if (!row.id) return
  showConfirmDialog(
    '删除确认',
    '确定要删除这条通知吗？删除后无法恢复',
    async () => {
      try {
        await deleteNotification(row.id)
        notificationList.value = notificationList.value.filter(item => item.id !== row.id)
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        })
      } catch (error) {
        console.error('删除失败', error)
        uni.showToast({
          title: '删除失败',
          icon: 'none'
        })
      }
    }
  )
}

const handleMarkAllAsRead = async () => {
  showConfirmDialog(
    '标记全部已读',
    '确定要将所有通知标为已读吗？',
    async () => {
      try {
        await markAllAsRead()
        notificationList.value.forEach(item => {
          item.isRead = true
        })
        uni.showToast({
          title: '已全部标为已读',
          icon: 'success'
        })
      } catch (error) {
        console.error('操作失败', error)
        uni.showToast({
          title: '操作失败',
          icon: 'none'
        })
      }
    }
  )
}

const handleTabChange = (tab: any) => {
  activeTab.value = tab.detail.value
}

const handleReadFilterChange = (event: any) => {
  readFilter.value = event.detail.value
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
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
    const month = date.getMonth() + 1
    const day = date.getDate()
    return `${month}/${day}`
  }
}

onMounted(() => {
  fetchNotifications()
})
</script>

<template>
  <view class="notifications-page">
    <view class="page-header">
      <view class="header-content">
        <text class="page-title">消息通知</text>
        <view v-if="unreadCount > 0" class="unread-badge">
          <text class="unread-count">{{ unreadCount }}</text>
        </view>
      </view>
      <view v-if="unreadCount > 0" class="mark-all-read" @click="handleMarkAllAsRead">
        <text class="mark-text">全部标为已读</text>
      </view>
    </view>

    <view class="tabs-section">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs">
          <view
            v-for="type in notificationTypes"
            :key="type.value"
            :class="['tab-item', activeTab === type.value ? 'active' : '']"
            @click="activeTab = type.value"
          >
            <text class="tab-icon">{{ type.icon }}</text>
            <text class="tab-text">{{ type.label }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="read-filter">
        <picker :value="readFilter" :range="[{value: 'all', label: '全部'}, {value: 'unread', label: '未读'}, {value: 'read', label: '已读'}]" range-key="label" @change="handleReadFilterChange">
          <view class="filter-picker">
            <text class="filter-text">{{ readFilter === 'all' ? '全部' : readFilter === 'unread' ? '未读' : '已读' }}</text>
          </view>
        </picker>
      </view>
    </view>

    <view class="notifications-content">
      <view v-if="loading" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="filteredList.length === 0" class="empty-container">
        <text class="empty-icon">📭</text>
        <text class="empty-text">暂无通知</text>
      </view>

      <view v-else class="notifications-list">
        <view
          v-for="row in filteredList"
          :key="row.id"
          :class="['notification-item', !row.isRead ? 'unread' : '']"
        >
          <view class="notification-left">
            <view
              class="notification-icon"
              :style="{ backgroundColor: getTypeColor(row.type) + '20' }"
            >
              <text class="icon-emoji">{{ getTypeIcon(row.type) }}</text>
            </view>
          </view>

          <view class="notification-center" @click="handleViewDetail(row)">
            <view class="notification-title-row">
              <text class="notification-title">{{ row.title }}</text>
              <view v-if="!row.isRead" class="unread-dot"></view>
            </view>
            <text class="notification-summary" v-if="row.summary">{{ row.summary }}</text>
            <text class="notification-time">{{ formatDate(row.createTime || '') }}</text>
          </view>

          <view class="notification-right">
            <view class="type-badge" :style="{ backgroundColor: getTypeColor(row.type) + '20', color: getTypeColor(row.type) }">
              {{ getTypeLabel(row.type) }}
            </view>
            <view class="action-buttons">
              <button
                v-if="!row.isRead"
                class="action-btn mark-read"
                @click="handleMarkAsRead(row)"
              >
                标记已读
              </button>
              <button
                class="action-btn delete"
                @click="handleDelete(row)"
              >
                删除
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="detailDialogVisible && currentNotification" class="dialog-mask" @click="detailDialogVisible = false">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">通知详情</text>
          <text class="dialog-close" @click="detailDialogVisible = false">×</text>
        </view>
        <view class="dialog-body">
          <view class="detail-icon-wrapper" :style="{ backgroundColor: getTypeColor(currentNotification.type) + '20' }">
            <text class="detail-icon-emoji">{{ getTypeIcon(currentNotification.type) }}</text>
          </view>
          <view class="detail-title-row">
            <text class="detail-title">{{ currentNotification.title }}</text>
            <view class="detail-type-badge" :style="{ backgroundColor: getTypeColor(currentNotification.type), color: '#ffffff' }">
              {{ getTypeLabel(currentNotification.type) }}
            </view>
          </view>
          <text class="detail-time">{{ currentNotification.createTime }}</text>
          <view class="detail-divider"></view>
          <text class="detail-content">{{ currentNotification.content }}</text>
        </view>
        <view class="dialog-footer">
          <button class="dialog-btn" @click="detailDialogVisible = false">关闭</button>
        </view>
      </view>
    </view>

    <view v-if="confirmDialogVisible" class="dialog-mask" @click="confirmDialogVisible = false">
      <view class="dialog-content confirm" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">{{ confirmDialogTitle }}</text>
        </view>
        <view class="dialog-body confirm-body">
          <text class="confirm-message">{{ confirmDialogMessage }}</text>
        </view>
        <view class="dialog-footer">
          <button class="dialog-btn cancel" @click="confirmDialogVisible = false">取消</button>
          <button class="dialog-btn confirm" @click="handleConfirmAction">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.notifications-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20rpx;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: #ffffff;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.page-title {
  font-size: 40rpx;
  font-weight: bold;
}

.unread-badge {
  background-color: #ef4444;
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
}

.unread-count {
  font-size: 24rpx;
  font-weight: bold;
}

.mark-all-read {
  display: inline-flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 12rpx;
}

.mark-text {
  font-size: 26rpx;
}

.tabs-section {
  background-color: #ffffff;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.tabs-scroll {
  white-space: nowrap;
  margin-bottom: 20rpx;
}

.tabs {
  display: inline-flex;
  gap: 16rpx;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  padding: 16rpx 28rpx;
  background-color: #f7f8fa;
  border-radius: 20rpx;
  transition: all 0.3s;
}

.tab-item.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.tab-icon {
  font-size: 32rpx;
}

.tab-text {
  font-size: 26rpx;
}

.read-filter {
  display: flex;
  justify-content: flex-end;
}

.filter-picker {
  padding: 12rpx 24rpx;
  background-color: #f7f8fa;
  border-radius: 8rpx;
}

.filter-text {
  font-size: 24rpx;
  color: #666666;
}

.notifications-content {
  padding: 24rpx 30rpx;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
  gap: 24rpx;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.empty-icon {
  font-size: 100rpx;
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.notification-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 32rpx;
  background-color: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.notification-item.unread {
  border-left: 4rpx solid #667eea;
}

.notification-left {
  flex-shrink: 0;
}

.notification-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
}

.icon-emoji {
  font-size: 40rpx;
}

.notification-center {
  flex: 1;
  min-width: 0;
}

.notification-title-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.notification-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
}

.unread-dot {
  width: 16rpx;
  height: 16rpx;
  background-color: #ef4444;
  border-radius: 50%;
  flex-shrink: 0;
}

.notification-summary {
  display: block;
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notification-time {
  display: block;
  font-size: 22rpx;
  color: #ccc;
}

.notification-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 16rpx;
  flex-shrink: 0;
}

.type-badge {
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.action-btn {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  border: none;
  background-color: transparent;
}

.action-btn.mark-read {
  background-color: rgba(34, 197, 94, 0.1);
  color: #22c55e;
}

.action-btn.delete {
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
  max-height: 80vh;
  background-color: #ffffff;
  border-radius: 20rpx;
  overflow: hidden;
}

.dialog-content.confirm {
  max-height: auto;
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
  max-height: 60vh;
  overflow-y: auto;
}

.dialog-body.confirm-body {
  padding: 40rpx 32rpx;
}

.detail-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 120rpx;
  height: 120rpx;
  border-radius: 24rpx;
  margin: 0 auto 32rpx;
}

.detail-icon-emoji {
  font-size: 64rpx;
}

.detail-title-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.detail-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.detail-type-badge {
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.detail-time {
  display: block;
  text-align: center;
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 24rpx;
}

.detail-divider {
  height: 1rpx;
  background-color: #f0f0f0;
  margin: 24rpx 0;
}

.detail-content {
  display: block;
  font-size: 28rpx;
  line-height: 1.8;
  color: #666666;
  white-space: pre-wrap;
}

.confirm-message {
  display: block;
  font-size: 30rpx;
  color: #333333;
  text-align: center;
  line-height: 1.6;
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
  background-color: #f7f8fa;
  color: #666666;
}

.dialog-btn.confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.dialog-btn.cancel {
  background-color: #f7f8fa;
  color: #666666;
}
</style>
