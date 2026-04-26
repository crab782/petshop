<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Bell, Document, Calendar, Check, Delete, Refresh, Close } from '@element-plus/icons-vue'
import { getReminderList, getUnreadCount, markAsRead, clearReadReminders, deleteReminder } from '@/api/merchant/oa/reminder'
import { ElMessage, ElNotification } from 'element-plus'

interface Reminder {
  id: number
  type: 'approval' | 'meeting' | 'task' | 'document'
  title: string
  content: string
  isRead: boolean
  createdAt: string
}

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible'])

const reminders = ref<Reminder[]>([])
const unreadCount = ref(0)
const loading = ref(false)
const activeTab = ref('all')
const pollTimer = ref<number | null>(null)
const lastReminderId = ref<number | null>(null)

const typeMap = {
  approval: { label: '审批', icon: Check, color: '#409EFF' },
  meeting: { label: '会议', icon: Calendar, color: '#E6A23C' },
  task: { label: '任务', icon: Document, color: '#67C23A' },
  document: { label: '公文', icon: Document, color: '#F56C6C' }
}

const filteredReminders = computed(() => {
  if (activeTab.value === 'all') {
    return reminders.value
  }
  return reminders.value.filter(r => r.type === activeTab.value)
})

const unreadCountByType = computed(() => {
  const count: Record<string, number> = {
    approval: 0,
    meeting: 0,
    task: 0,
    document: 0
  }
  reminders.value.forEach(r => {
    if (!r.isRead && count[r.type] !== undefined) {
      count[r.type]++
    }
  })
  return count
})

const loadReminders = async (showNotification = false) => {
  loading.value = true
  try {
    const result = await getReminderList({ limit: 10 })
    const newReminders = result.data || []
    
    // 检测新消息并发送通知
    if (showNotification && newReminders.length > 0) {
      const firstReminder = newReminders[0]
      if (lastReminderId.value === null || firstReminder.id !== lastReminderId.value) {
        // 有新消息
        const typeInfo = typeMap[firstReminder.type as keyof typeof typeMap]
        ElNotification({
          title: '新消息提醒',
          message: `${typeInfo?.label || '消息'}: ${firstReminder.title}`,
          type: 'info',
          duration: 4000,
          position: 'bottom-right',
          offset: 20,
          icon: typeInfo?.icon || Bell
        })
        lastReminderId.value = firstReminder.id
      }
    }
    
    reminders.value = newReminders
  } catch (error) {
    console.error('加载消息失败:', error)
  } finally {
    loading.value = false
  }
}

const loadUnreadCount = async () => {
  try {
    const result = await getUnreadCount()
    unreadCount.value = result.data?.total || 0
  } catch (error) {
    console.error('获取未读数量失败:', error)
  }
}

const handleMarkAsRead = async (id: number) => {
  try {
    await markAsRead(id)
    const reminder = reminders.value.find(r => r.id === id)
    if (reminder) {
      reminder.isRead = true
    }
    await loadUnreadCount()
    ElMessage.success('已标记为已读')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleClearRead = async () => {
  try {
    await clearReadReminders()
    reminders.value = reminders.value.filter(r => !r.isRead)
    await loadUnreadCount()
    ElMessage.success('已清除已读消息')
  } catch (error) {
    ElMessage.error('清除失败')
  }
}

const handleDelete = async (id: number) => {
  try {
    await deleteReminder(id)
    reminders.value = reminders.value.filter(r => r.id !== id)
    await loadUnreadCount()
    ElMessage.success('删除成功')
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

const handleMarkAllAsRead = async () => {
  try {
    reminders.value.forEach(r => r.isRead = true)
    await loadUnreadCount()
    ElMessage.success('全部标记为已读')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleRefresh = () => {
  loadReminders()
  loadUnreadCount()
  ElMessage.success('刷新成功')
}

const formatTime = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return date.toLocaleDateString('zh-CN')
}

const startPolling = () => {
  // 初始加载时记录第一条消息 ID
  if (reminders.value.length > 0) {
    lastReminderId.value = reminders.value[0].id
  }
  
  pollTimer.value = window.setInterval(() => {
    loadReminders(true) // 轮询时显示通知
    loadUnreadCount()
  }, 30000)
}

const stopPolling = () => {
  if (pollTimer.value) {
    clearInterval(pollTimer.value)
    pollTimer.value = null
  }
}

onMounted(() => {
  loadReminders()
  loadUnreadCount()
  startPolling()
})

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
  <el-drawer
    v-model="visible"
    title="消息中心"
    size="400px"
    :with-header="true"
  >
    <template #header>
      <div class="drawer-header">
        <h2>消息中心</h2>
        <div class="header-actions">
          <el-button :icon="Check" circle size="small" @click="handleMarkAllAsRead" title="全部标记已读" />
          <el-button :icon="Refresh" circle size="small" @click="handleRefresh" title="刷新" />
          <el-button :icon="Delete" circle size="small" @click="handleClearRead" title="清除已读" />
        </div>
      </div>
    </template>

    <div class="message-center">
      <div class="unread-summary">
        <el-tag type="danger" effect="dark" round>
          未读 {{ unreadCount }} 条
        </el-tag>
      </div>

      <el-tabs v-model="activeTab" class="message-tabs">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane
          v-for="(typeInfo, type) in typeMap"
          :key="type"
          :label="typeInfo.label"
          :name="type"
        >
          <template #label>
            <span>
              {{ typeInfo.label }}
              <el-tag
                v-if="unreadCountByType[type] > 0"
                type="danger"
                size="small"
                effect="dark"
              >
                {{ unreadCountByType[type] }}
              </el-tag>
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <el-empty v-if="filteredReminders.length === 0" description="暂无消息" />

      <el-scrollbar v-else max-height="calc(100vh - 250px)">
        <div class="message-list">
          <div
            v-for="message in filteredReminders"
            :key="message.id"
            :class="['message-item', { 'is-read': message.isRead }]"
          >
            <div class="message-icon" :style="{ background: typeMap[message.type].color }">
              <el-icon :size="20">
                <component :is="typeMap[message.type].icon" />
              </el-icon>
            </div>
            <div class="message-content">
              <div class="message-header">
                <span class="message-title">{{ message.title }}</span>
                <el-tag :type="message.isRead ? 'info' : 'danger'" size="small" effect="plain">
                  {{ message.isRead ? '已读' : '未读' }}
                </el-tag>
              </div>
              <p class="message-text">{{ message.content }}</p>
              <div class="message-footer">
                <span class="message-time">{{ formatTime(message.createdAt) }}</span>
                <div class="message-actions">
                  <el-button
                    v-if="!message.isRead"
                    type="primary"
                    link
                    size="small"
                    @click.stop="handleMarkAsRead(message.id)"
                  >
                    标记已读
                  </el-button>
                  <el-button
                    type="danger"
                    link
                    size="small"
                    @click.stop="handleDelete(message.id)"
                  >
                    删除
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
  </el-drawer>
</template>

<style scoped>
.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.drawer-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.message-center {
  padding: 16px 0;
}

.unread-summary {
  margin-bottom: 16px;
  text-align: center;
}

.message-tabs {
  margin-bottom: 16px;
}

:deep(.el-tabs__item) {
  font-size: 14px;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
  cursor: pointer;
}

.message-item:hover {
  background-color: #f5f7fa;
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.message-item.is-read {
  opacity: 0.7;
}

.message-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.message-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.message-text {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.message-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.message-time {
  font-size: 12px;
  color: #909399;
}
</style>
