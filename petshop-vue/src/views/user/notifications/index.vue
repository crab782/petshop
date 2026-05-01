<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Mail, ShoppingCart, Calendar, MessageSquare, Loader2, Check, Trash2 } from 'lucide-vue-next'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  markBatchAsRead,
  deleteNotification,
  deleteBatchNotifications,
  type Notification
} from '@/api/notification'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'

const loading = ref(false)
const activeTab = ref('all')
const readFilter = ref<string>('all')
const notificationList = ref<Notification[]>([])
const detailDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)
const currentNotification = reactive<Notification>({
  id: 0,
  type: 'system',
  title: '',
  summary: '',
  content: '',
  isRead: false,
  createTime: ''
})

const selectedIds = ref<number[]>([])
const selectedRows = ref<Notification[]>([])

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

const unreadCount = computed(() => {
  return notificationList.value.filter(item => !item.isRead).length
})

const notificationTypes = [
  { value: 'system', label: '系统通知', icon: Mail, color: '#3b82f6' },
  { value: 'order', label: '订单通知', icon: ShoppingCart, color: '#22c55e' },
  { value: 'appointment', label: '预约通知', icon: Calendar, color: '#f59e0b' },
  { value: 'review', label: '评价通知', icon: MessageSquare, color: '#ef4444' }
]

const getNotificationTypeInfo = (type: string) => {
  return notificationTypes.find(t => t.value === type) || notificationTypes[0]
}

const getNotificationIcon = (type: string) => {
  return getNotificationTypeInfo(type).icon
}

const getNotificationIconColor = (type: string) => {
  return getNotificationTypeInfo(type).color
}

const getTypeLabel = (type: string) => {
  return getNotificationTypeInfo(type).label
}

const getTypeBadgeColor = (type: string) => {
  const map: Record<string, string> = {
    'system': 'bg-blue-100 text-blue-800',
    'order': 'bg-green-100 text-green-800',
    'appointment': 'bg-yellow-100 text-yellow-800',
    'review': 'bg-red-100 text-red-800'
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const fetchNotifications = async () => {
  try {
    loading.value = true
    const res = await getNotifications()
    notificationList.value = res || []
  } catch {
    toast.error('获取通知列表失败')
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
  if (!row.isRead) {
    try {
      await markAsRead(row.id)
      row.isRead = true
    } catch {
      toast.error('标记已读失败')
    }
  }
  currentNotification.id = row.id
  currentNotification.type = row.type
  currentNotification.title = row.title
  currentNotification.summary = row.summary
  currentNotification.content = row.content
  currentNotification.isRead = row.isRead
  currentNotification.createTime = row.createTime
  detailDialogVisible.value = true
}

const handleMarkAsRead = async (row: Notification) => {
  try {
    await markAsRead(row.id)
    row.isRead = true
    toast.success('已标记为已读')
  } catch {
    toast.error('操作失败')
  }
}

const handleDelete = async (row: Notification) => {
  showConfirmDialog(
    '删除确认',
    '确定要删除这条通知吗？删除后无法恢复',
    async () => {
      try {
        await deleteNotification(row.id)
        notificationList.value = notificationList.value.filter(item => item.id !== row.id)
        toast.success('删除成功')
      } catch {
        toast.error('删除失败')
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
        toast.success('已全部标为已读')
      } catch {
        toast.error('操作失败')
      }
    }
  )
}

const handleCheckboxChange = (row: Notification, checked: boolean) => {
  if (checked) {
    if (!selectedIds.value.includes(row.id)) {
      selectedIds.value.push(row.id)
      selectedRows.value.push(row)
    }
  } else {
    selectedIds.value = selectedIds.value.filter(id => id !== row.id)
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleBatchMarkRead = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要标记的通知')
    return
  }
  try {
    await markBatchAsRead(selectedIds.value)
    notificationList.value.forEach(item => {
      if (selectedIds.value.includes(item.id)) {
        item.isRead = true
      }
    })
    selectedIds.value = []
    selectedRows.value = []
    toast.success('批量标记成功')
  } catch {
    toast.error('操作失败')
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请选择要删除的通知')
    return
  }
  showConfirmDialog(
    '批量删除确认',
    `确定要删除选中的 ${selectedIds.value.length} 条通知吗？`,
    async () => {
      try {
        await deleteBatchNotifications(selectedIds.value)
        notificationList.value = notificationList.value.filter(item => !selectedIds.value.includes(item.id))
        selectedIds.value = []
        selectedRows.value = []
        toast.success('批量删除成功')
      } catch {
        toast.error('操作失败')
      }
    }
  )
}

const handleTabChange = (tab: string) => {
  activeTab.value = tab
}

onMounted(() => {
  fetchNotifications()
})
</script>

<template>
  <div class="notifications max-w-[1100px] mx-auto p-5">
    <h1 class="text-2xl font-bold text-gray-800 mb-6">消息通知</h1>

    <Card>
      <CardHeader class="border-b">
        <div class="flex justify-between items-center flex-wrap gap-4">
          <div class="flex items-center flex-wrap gap-4">
            <div class="flex border-b border-gray-200">
              <button
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'all' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
                @click="handleTabChange('all')"
              >
                全部
              </button>
              <button
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'system' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
                @click="handleTabChange('system')"
              >
                系统通知
              </button>
              <button
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'order' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
                @click="handleTabChange('order')"
              >
                订单通知
              </button>
              <button
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'appointment' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
                @click="handleTabChange('appointment')"
              >
                预约通知
              </button>
              <button
                class="px-4 py-2 text-sm font-medium transition-colors relative"
                :class="activeTab === 'review' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'"
                @click="handleTabChange('review')"
              >
                评价通知
              </button>
            </div>
            <Select v-model="readFilter">
              <SelectTrigger class="w-[120px]">
                <SelectValue placeholder="阅读状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="unread">未读</SelectItem>
                <SelectItem value="read">已读</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Button
              v-if="unreadCount > 0"
              variant="outline"
              size="sm"
              @click="handleMarkAllAsRead"
            >
              全部标为已读
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent class="pt-4">
        <div v-if="selectedIds.length > 0" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-4">
          <span class="text-sm text-gray-600">已选择 {{ selectedIds.length }} 条</span>
          <Button variant="default" size="sm" @click="handleBatchMarkRead">
            <Check class="h-4 w-4 mr-1" />
            批量标记已读
          </Button>
          <Button variant="destructive" size="sm" @click="handleBatchDelete">
            <Trash2 class="h-4 w-4 mr-1" />
            批量删除
          </Button>
        </div>

        <div v-if="loading" class="min-h-[200px] flex items-center justify-center">
          <div class="flex items-center gap-2 text-gray-500">
            <Loader2 class="h-5 w-5 animate-spin" />
            加载中...
          </div>
        </div>

        <div v-else-if="filteredList.length === 0" class="min-h-[200px] flex flex-col items-center justify-center gap-4">
          <Mail class="h-12 w-12 text-gray-300" />
          <p class="text-gray-500">暂无通知</p>
        </div>

        <div v-else class="notification-list">
          <div
            v-for="row in filteredList"
            :key="row.id"
            class="notification-item border-b border-gray-100 last:border-b-0"
          >
            <div class="flex items-center p-3 hover:bg-gray-50 transition-colors rounded-lg">
              <Checkbox
                :model-value="selectedIds.includes(row.id)"
                @update:model-value="handleCheckboxChange(row, $event)"
                class="mr-3"
              />

              <div class="mr-3">
                <span
                  :class="['px-2 py-1 rounded-full text-xs font-medium', getTypeBadgeColor(row.type)]"
                >
                  {{ getTypeLabel(row.type) }}
                </span>
              </div>

              <div
                class="flex-1 cursor-pointer flex items-start gap-3"
                @click="handleViewDetail(row)"
              >
                <div
                  class="notification-icon flex items-center justify-center w-10 h-10 rounded-lg flex-shrink-0"
                  :style="{ backgroundColor: getNotificationIconColor(row.type) + '20', color: getNotificationIconColor(row.type) }"
                >
                  <component :is="getNotificationIcon(row.type)" class="h-5 w-5" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-sm font-medium text-gray-800">{{ row.title }}</span>
                    <span
                      v-if="!row.isRead"
                      class="px-2 py-0.5 text-xs bg-red-100 text-red-800 rounded-full"
                    >
                      未读
                    </span>
                  </div>
                  <p class="text-xs text-gray-600 truncate">{{ row.summary }}</p>
                  <p class="text-xs text-gray-400 mt-1">{{ row.createTime }}</p>
                </div>
              </div>

              <div class="ml-3 flex items-center gap-1">
                <span
                  :class="['px-2 py-1 rounded-full text-xs font-medium', row.isRead ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800']"
                >
                  {{ row.isRead ? '已读' : '未读' }}
                </span>
              </div>

              <div class="ml-3 flex items-center gap-1">
                <Button variant="ghost" size="sm" @click="handleViewDetail(row)">查看</Button>
                <Button
                  v-if="!row.isRead"
                  variant="ghost"
                  size="sm"
                  class="text-green-600 hover:text-green-700 hover:bg-green-50"
                  @click="handleMarkAsRead(row)"
                >
                  标记已读
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  class="text-red-500 hover:text-red-600 hover:bg-red-50"
                  @click="handleDelete(row)"
                >
                  删除
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>通知详情</DialogTitle>
        </DialogHeader>
        
        <div class="py-4">
          <div class="flex items-start gap-4 mb-4">
            <div
              class="detail-icon flex items-center justify-center w-14 h-14 rounded-xl flex-shrink-0"
              :style="{ backgroundColor: getNotificationIconColor(currentNotification.type) + '20', color: getNotificationIconColor(currentNotification.type) }"
            >
              <component :is="getNotificationIcon(currentNotification.type)" class="h-8 w-8" />
            </div>
            <div class="flex-1">
              <h2 class="text-xl font-bold text-gray-800 mb-2">{{ currentNotification.title }}</h2>
              <div class="flex items-center gap-3">
                <span
                  :class="['px-2 py-1 rounded-full text-xs font-medium', getTypeBadgeColor(currentNotification.type)]"
                >
                  {{ getTypeLabel(currentNotification.type) }}
                </span>
                <span class="text-sm text-gray-500">{{ currentNotification.createTime }}</span>
              </div>
            </div>
          </div>
          <hr class="border-gray-200 my-4" />
          <div class="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {{ currentNotification.content }}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="detailDialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="confirmDialogVisible">
      <DialogContent class="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{{ confirmDialogTitle }}</DialogTitle>
        </DialogHeader>
        <p class="text-gray-600">{{ confirmDialogMessage }}</p>
        <DialogFooter>
          <Button variant="outline" @click="confirmDialogVisible = false">取消</Button>
          <Button @click="handleConfirmAction">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  .notifications {
    padding: 16px;
  }
}
</style>
