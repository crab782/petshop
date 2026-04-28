<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, Teleport } from 'vue'
import { Bell, FileText, Calendar, Check, Trash2, RefreshCw, X, CheckCircle, FileCheck, Clock, ClipboardList } from 'lucide-vue-next'
import { getReminderList, getUnreadCount, markAsRead, clearReadReminders, deleteReminder } from '@/api/merchant/oa/reminder'
import { cn } from '@/lib/utils'
import Badge from '@/components/ui/badge/Badge.vue'
import Button from '@/components/ui/button/Button.vue'

interface Reminder {
  id: number
  type: 'approval' | 'meeting' | 'task' | 'document'
  title: string
  content: string
  isRead: boolean
  createdAt: string
}

interface Toast {
  id: number
  message: string
  type: 'success' | 'error'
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
const toasts = ref<Toast[]>([])
let toastId = 0

const typeMap = {
  approval: { label: '审批', icon: CheckCircle, color: 'bg-blue-500' },
  meeting: { label: '会议', icon: Clock, color: 'bg-amber-500' },
  task: { label: '任务', icon: ClipboardList, color: 'bg-green-500' },
  document: { label: '公文', icon: FileCheck, color: 'bg-red-500' }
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

const showToast = (message: string, type: 'success' | 'error' = 'success') => {
  const id = ++toastId
  toasts.value.push({ id, message, type })
  setTimeout(() => {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }, 3000)
}

const closeDrawer = () => {
  emit('update:visible', false)
}

const loadReminders = async (showNotification = false) => {
  loading.value = true
  try {
    const result = await getReminderList({ limit: 10 })
    const newReminders = result.data || []
    
    if (showNotification && newReminders.length > 0) {
      const firstReminder = newReminders[0]
      if (lastReminderId.value === null || firstReminder.id !== lastReminderId.value) {
        const typeInfo = typeMap[firstReminder.type as keyof typeof typeMap]
        showToast(`${typeInfo?.label || '消息'}: ${firstReminder.title}`, 'success')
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
    unreadCount.value = result.data?.count || 0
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
    showToast('已标记为已读')
  } catch (error) {
    showToast('操作失败', 'error')
  }
}

const handleClearRead = async () => {
  try {
    await clearReadReminders()
    reminders.value = reminders.value.filter(r => !r.isRead)
    await loadUnreadCount()
    showToast('已清除已读消息')
  } catch (error) {
    showToast('清除失败', 'error')
  }
}

const handleDelete = async (id: number) => {
  try {
    await deleteReminder(id)
    reminders.value = reminders.value.filter(r => r.id !== id)
    await loadUnreadCount()
    showToast('删除成功')
  } catch (error) {
    showToast('删除失败', 'error')
  }
}

const handleMarkAllAsRead = async () => {
  try {
    reminders.value.forEach(r => r.isRead = true)
    await loadUnreadCount()
    showToast('全部标记为已读')
  } catch (error) {
    showToast('操作失败', 'error')
  }
}

const handleRefresh = () => {
  loadReminders()
  loadUnreadCount()
  showToast('刷新成功')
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
  if (reminders.value.length > 0) {
    lastReminderId.value = reminders.value[0].id
  }
  
  pollTimer.value = window.setInterval(() => {
    loadReminders(true)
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
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="visible" class="fixed inset-0 z-50">
        <div 
          class="fixed inset-0 bg-black/50 transition-opacity" 
          @click="closeDrawer"
        />
        <div class="fixed right-0 top-0 h-full w-[400px] bg-white shadow-xl flex flex-col">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-semibold text-gray-900">消息中心</h2>
            <div class="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                class="h-8 w-8"
                @click="handleMarkAllAsRead"
                title="全部标记已读"
              >
                <Check class="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                class="h-8 w-8"
                @click="handleRefresh"
                title="刷新"
              >
                <RefreshCw class="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                class="h-8 w-8"
                @click="handleClearRead"
                title="清除已读"
              >
                <Trash2 class="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                class="h-8 w-8"
                @click="closeDrawer"
              >
                <X class="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div class="flex-1 overflow-hidden flex flex-col p-4">
            <div class="flex justify-center mb-4">
              <Badge variant="destructive" class="px-3 py-1 text-sm">
                未读 {{ unreadCount }} 条
              </Badge>
            </div>

            <div class="flex border-b border-gray-200 mb-4">
              <button
                :class="cn(
                  'px-4 py-2 text-sm font-medium transition-colors relative',
                  activeTab === 'all' 
                    ? 'text-primary border-b-2 border-primary' 
                    : 'text-gray-500 hover:text-gray-700'
                )"
                @click="activeTab = 'all'"
              >
                全部
              </button>
              <button
                v-for="(typeInfo, type) in typeMap"
                :key="type"
                :class="cn(
                  'px-4 py-2 text-sm font-medium transition-colors relative',
                  activeTab === type 
                    ? 'text-primary border-b-2 border-primary' 
                    : 'text-gray-500 hover:text-gray-700'
                )"
                @click="activeTab = type"
              >
                <span class="flex items-center gap-1">
                  {{ typeInfo.label }}
                  <Badge 
                    v-if="unreadCountByType[type] > 0"
                    variant="destructive"
                    class="ml-1 h-5 min-w-5 px-1.5 text-xs"
                  >
                    {{ unreadCountByType[type] }}
                  </Badge>
                </span>
              </button>
            </div>

            <div v-if="filteredReminders.length === 0" class="flex-1 flex flex-col items-center justify-center text-gray-400">
              <Bell class="h-12 w-12 mb-2" />
              <p class="text-sm">暂无消息</p>
            </div>

            <div v-else class="flex-1 overflow-y-auto pr-2">
              <div class="flex flex-col gap-3">
                <div
                  v-for="message in filteredReminders"
                  :key="message.id"
                  :class="cn(
                    'flex gap-3 p-3 rounded-lg border border-gray-200 transition-all cursor-pointer hover:bg-gray-50 hover:translate-x-1 hover:shadow-sm',
                    message.isRead && 'opacity-70'
                  )"
                >
                  <div 
                    :class="cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0',
                      typeMap[message.type].color
                    )"
                  >
                    <component :is="typeMap[message.type].icon" class="h-5 w-5" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold text-gray-900">{{ message.title }}</span>
                      <Badge 
                        :variant="message.isRead ? 'secondary' : 'destructive'"
                        class="text-xs"
                      >
                        {{ message.isRead ? '已读' : '未读' }}
                      </Badge>
                    </div>
                    <p class="text-xs text-gray-600 leading-relaxed line-clamp-2 mb-2">
                      {{ message.content }}
                    </p>
                    <div class="flex items-center justify-between">
                      <span class="text-xs text-gray-400">{{ formatTime(message.createdAt) }}</span>
                      <div class="flex items-center gap-2">
                        <Button
                          v-if="!message.isRead"
                          variant="link"
                          size="sm"
                          class="h-auto p-0 text-xs text-primary"
                          @click.stop="handleMarkAsRead(message.id)"
                        >
                          标记已读
                        </Button>
                        <Button
                          variant="link"
                          size="sm"
                          class="h-auto p-0 text-xs text-destructive"
                          @click.stop="handleDelete(message.id)"
                        >
                          删除
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="cn(
            'px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 text-sm font-medium',
            toast.type === 'success' 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
          )"
        >
          <CheckCircle v-if="toast.type === 'success'" class="h-4 w-4" />
          <X v-else class="h-4 w-4" />
          {{ toast.message }}
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: all 0.3s ease;
}

.drawer-enter-active .fixed.right-0,
.drawer-leave-active .fixed.right-0 {
  transition: transform 0.3s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .fixed.right-0,
.drawer-leave-to .fixed.right-0 {
  transform: translateX(100%);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
