<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Bell, FileText, Calendar, Check, Trash2, RefreshCw, X } from 'lucide-vue-next'
import { getReminderList, getUnreadCount, markAsRead, clearReadReminders, deleteReminder } from '@/api/merchant/oa/reminder'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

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
  task: { label: '任务', icon: FileText, color: '#67C23A' },
  document: { label: '公文', icon: FileText, color: '#F56C6C' }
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
    
    if (showNotification && newReminders.length > 0) {
      const firstReminder = newReminders[0]
      if (lastReminderId.value === null || firstReminder.id !== lastReminderId.value) {
        const typeInfo = typeMap[firstReminder.type as keyof typeof typeMap]
        toast.info(`${typeInfo?.label || '消息'}: ${firstReminder.title}`, {
          duration: 4000,
          description: '新消息提醒'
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
    toast.success('已标记为已读')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleClearRead = async () => {
  try {
    await clearReadReminders()
    reminders.value = reminders.value.filter(r => !r.isRead)
    await loadUnreadCount()
    toast.success('已清除已读消息')
  } catch (error) {
    toast.error('清除失败')
  }
}

const handleDelete = async (id: number) => {
  try {
    await deleteReminder(id)
    reminders.value = reminders.value.filter(r => r.id !== id)
    await loadUnreadCount()
    toast.success('删除成功')
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleMarkAllAsRead = async () => {
  try {
    reminders.value.forEach(r => r.isRead = true)
    await loadUnreadCount()
    toast.success('全部标记为已读')
  } catch (error) {
    toast.error('操作失败')
  }
}

const handleRefresh = () => {
  loadReminders()
  loadUnreadCount()
  toast.success('刷新成功')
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
  <div v-if="visible" class="fixed inset-y-0 right-0 z-50 w-[400px] bg-white dark:bg-gray-900 shadow-xl border-l">
    <div class="flex items-center justify-between p-4 border-b">
      <h2 class="text-lg font-semibold">消息中心</h2>
      <div class="flex gap-2">
        <Button variant="ghost" size="sm" @click="handleMarkAllAsRead" title="全部标记已读">
          <Check class="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" @click="handleRefresh" title="刷新">
          <RefreshCw class="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" @click="handleClearRead" title="清除已读">
          <Trash2 class="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" @click="emit('update:visible', false)" title="关闭">
          <X class="w-4 h-4" />
        </Button>
      </div>
    </div>

    <div class="p-4">
      <div class="mb-4 text-center">
        <Badge variant="destructive" class="text-sm">
          未读 {{ unreadCount }} 条
        </Badge>
      </div>

      <Tabs v-model="activeTab">
        <TabsList class="w-full mb-4">
          <TabsTrigger value="all" class="flex-1">
            全部
          </TabsTrigger>
          <TabsTrigger
            v-for="(typeInfo, type) in typeMap"
            :key="type"
            :value="type"
            class="flex-1 relative"
          >
            {{ typeInfo.label }}
            <Badge
              v-if="unreadCountByType[type] > 0"
              variant="destructive"
              class="ml-1 text-xs"
            >
              {{ unreadCountByType[type] }}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent v-for="(typeInfo, type) in { all: { label: '全部' }, ...typeMap }" :key="type" :value="type">
          <div v-if="filteredReminders.length === 0" class="py-8 text-center text-muted-foreground">
            <Bell class="w-12 h-12 mx-auto mb-2 opacity-50" />
            暂无消息
          </div>

          <div v-else class="space-y-3 max-h-[calc(100vh-250px)] overflow-y-auto">
            <div
              v-for="message in filteredReminders"
              :key="message.id"
              :class="[
                'flex gap-3 p-3 rounded-lg border transition-all cursor-pointer',
                { 'opacity-70': message.isRead },
                'hover:bg-gray-50 dark:hover:bg-gray-800 hover:translate-x-1 hover:shadow-md'
              ]"
            >
              <div 
                class="w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                :style="{ background: typeMap[message.type].color }"
              >
                <component :is="typeMap[message.type].icon" class="w-5 h-5" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between mb-2">
                  <span class="font-medium text-sm truncate">{{ message.title }}</span>
                  <Badge :variant="message.isRead ? 'secondary' : 'destructive'" class="text-xs">
                    {{ message.isRead ? '已读' : '未读' }}
                  </Badge>
                </div>
                <p class="text-sm text-muted-foreground line-clamp-2 mb-2">{{ message.content }}</p>
                <div class="flex items-center justify-between">
                  <span class="text-xs text-muted-foreground">{{ formatTime(message.createdAt) }}</span>
                  <div class="flex gap-2">
                    <Button
                      v-if="!message.isRead"
                      variant="ghost"
                      size="sm"
                      @click.stop="handleMarkAsRead(message.id)"
                      class="text-xs"
                    >
                      标记已读
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      @click.stop="handleDelete(message.id)"
                      class="text-xs text-destructive"
                    >
                      删除
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  </div>
</template>
