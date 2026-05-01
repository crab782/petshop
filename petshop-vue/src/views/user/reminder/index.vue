<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { getUserReminders, createReminder, updateReminder, deleteReminder, getUserPets, type Reminder, type Pet } from '@/api/medical'
import { Bell, Clock, Calendar, Pencil, Trash2, Check, Plus, Loader2, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const dialogVisible = ref(false)
const dialogTitle = ref('添加提醒')
const isEdit = ref(false)
const currentReminderId = ref<number | null>(null)
const confirmDialogVisible = ref(false)
const confirmDialogTitle = ref('')
const confirmDialogMessage = ref('')
const confirmDialogAction = ref<(() => Promise<void>) | null>(null)

const loading = ref(false)
const reminders = ref<Reminder[]>([])
const allReminders = ref<Reminder[]>([])
const pets = ref<Pet[]>([])

const searchKeyword = ref('')
const selectedPetId = ref<string | undefined>()
const selectedType = ref('')
const selectedStatus = ref('')
const isEdit = ref(false)

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const reminderForm = ref({
  petId: '' as string,
  reminderType: 'vaccination' as 'vaccination' | 'deworming' | 'checkup' | 'medication' | 'other',
  reminderTitle: '',
  reminderContent: '',
  reminderTime: '',
  repeatType: 'none' as 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly'
})

const reminderTypes = [
  { value: 'vaccination', label: '疫苗接种', color: '#22c55e' },
  { value: 'deworming', label: '驱虫提醒', color: '#3b82f6' },
  { value: 'checkup', label: '体检提醒', color: '#f59e0b' },
  { value: 'medication', label: '用药提醒', color: '#a855f7' },
  { value: 'other', label: '其他', color: '#6b7280' }
]

const statusOptions = [
  { value: 'pending', label: '待提醒' },
  { value: 'reminded', label: '已提醒' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const recurringPatterns = [
  { value: 'daily', label: '每天' },
  { value: 'weekly', label: '每周' },
  { value: 'monthly', label: '每月' },
  { value: 'yearly', label: '每年' }
]

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const filteredReminders = computed(() => {
  let filtered = allReminders.value

  if (searchKeyword.value) {
    filtered = filtered.filter(reminder => {
      const r = reminder as any
      return (r.title || r.reminderTitle || '')?.includes(searchKeyword.value) ||
        (r.content || r.reminderContent || '')?.includes(searchKeyword.value) ||
        (reminder.petName || '')?.includes(searchKeyword.value)
    })
  }

  if (selectedPetId.value) {
    filtered = filtered.filter(reminder => String(reminder.petId) === selectedPetId.value)
  }

  if (selectedType.value) {
    filtered = filtered.filter(reminder => reminder.reminderType === selectedType.value)
  }

  if (selectedStatus.value) {
    filtered = filtered.filter(reminder => reminder.status === selectedStatus.value)
  }

  total.value = filtered.length
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filtered.slice(start, end)
})

const fetchReminders = async () => {
  loading.value = true
  try {
    const res = await getUserReminders()
    const data = res as any
    allReminders.value = data?.data || data || []
    reminders.value = data?.data || data || []
  } catch {
    toast.error('获取提醒列表失败')
  } finally {
    loading.value = false
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
  } catch {
    toast.error('获取宠物列表失败')
  }
}

const resetForm = () => {
  reminderForm.value = {
    petId: '',
    reminderType: 'vaccination',
    reminderTitle: '',
    reminderContent: '',
    reminderTime: '',
    repeatType: 'none'
  }
}

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加提醒'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: Reminder) => {
  isEdit.value = true
  dialogTitle.value = '编辑提醒'
  currentReminderId.value = row.id
  reminderForm.value = {
    petId: row.petId ? String(row.petId) : '',
    reminderType: row.reminderType as any,
    reminderTitle: row.reminderTitle,
    reminderContent: row.reminderContent,
    reminderTime: row.reminderTime,
    repeatType: row.repeatType || 'none'
  }
  dialogVisible.value = true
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

const handleDelete = async (row: Reminder) => {
  showConfirmDialog(
    '删除确认',
    '确定要删除该提醒吗？',
    async () => {
      try {
        await deleteReminder(row.id)
        toast.success('删除成功')
        fetchReminders()
      } catch {
        toast.error('删除失败')
      }
    }
  )
}

const handleSubmit = async () => {
  if (!reminderForm.value.petId) {
    toast.warning('请选择宠物')
    return
  }
  if (!reminderForm.value.reminderTitle) {
    toast.warning('请输入提醒标题')
    return
  }
  if (!reminderForm.value.reminderTime) {
    toast.warning('请选择提醒时间')
    return
  }

  try {
    const data = {
      userId: 1,
      petId: Number(reminderForm.value.petId),
      reminderType: reminderForm.value.reminderType,
      reminderTitle: reminderForm.value.reminderTitle,
      reminderContent: reminderForm.value.reminderContent,
      reminderTime: reminderForm.value.reminderTime,
      repeatType: reminderForm.value.repeatType
    }

    if (isEdit.value && currentReminderId.value) {
      await updateReminder(currentReminderId.value, data)
      toast.success('更新成功')
    } else {
      await createReminder(data)
      toast.success('添加成功')
    }
    dialogVisible.value = false
    fetchReminders()
  } catch {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleMarkCompleted = async (row: Reminder) => {
  try {
    await updateReminderStatus(row.id, 'completed')
    toast.success('标记为已完成')
    fetchReminders()
  } catch {
    toast.error('操作失败')
  }
}

const handleMarkSent = async (row: Reminder) => {
  try {
    await updateReminderStatus(row.id, 'reminded')
    toast.success('标记为已提醒')
    fetchReminders()
  } catch {
    toast.error('操作失败')
  }
}

const updateReminderStatus = async (id: number, status: string) => {
  const { updateReminder } = await import('@/api/medical')
  return updateReminder(id, { status })
}

const resetFilters = () => {
  searchKeyword.value = ''
  selectedPetId.value = undefined
  selectedType.value = ''
  selectedStatus.value = ''
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const getTypeLabel = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.label || type
}

const getTypeColor = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.color || '#666666'
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'reminded':
      return 'bg-yellow-100 text-yellow-800'
    case 'pending':
      return 'bg-blue-100 text-blue-800'
    case 'cancelled':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'reminded':
      return '已提醒'
    case 'pending':
      return '待提醒'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

onMounted(() => {
  fetchReminders()
  fetchPets()
})
</script>

<template>
  <div class="reminder-page min-h-screen p-5">
    <div class="page-header text-center mb-8 pt-5">
      <h1 class="page-title text-3xl font-bold text-gray-800 m-0 mb-3">提醒管理</h1>
      <p class="page-description text-base text-gray-600 m-0">管理宠物的疫苗接种、驱虫、体检等提醒</p>
    </div>

    <div class="container max-w-[1400px] mx-auto">
      <Card class="filter-card mb-6 rounded-lg">
        <CardContent class="p-4">
          <div class="filter-content flex flex-col gap-4">
            <div class="filter-row flex gap-3 flex-wrap items-center">
              <div class="relative">
                <Input
                  v-model="searchKeyword"
                  placeholder="搜索提醒标题、内容、宠物名称"
                  class="w-[300px] pl-9"
                />
                <Bell class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
              
              <Select v-model="selectedPetId">
                <SelectTrigger class="w-[200px]">
                  <SelectValue placeholder="选择宠物" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem 
                    v-for="pet in pets" 
                    :key="pet.id" 
                    :value="String(pet.id)"
                  >
                    {{ pet.name }}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select v-model="selectedType">
                <SelectTrigger class="w-[150px]">
                  <SelectValue placeholder="提醒类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem 
                    v-for="type in reminderTypes" 
                    :key="type.value" 
                    :value="type.value"
                  >
                    {{ type.label }}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select v-model="selectedStatus">
                <SelectTrigger class="w-[120px]">
                  <SelectValue placeholder="状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem 
                    v-for="status in statusOptions" 
                    :key="status.value" 
                    :value="status.value"
                  >
                    {{ status.label }}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" @click="resetFilters">重置</Button>
              <Button @click="handleAdd" class="flex items-center gap-1">
                <Plus class="w-4 h-4" />
                添加提醒
              </Button>
            </div>

            <div class="filter-actions flex justify-end pt-3 border-t border-gray-200">
              <span class="total-count text-sm text-gray-600">共 {{ total }} 条提醒</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="reminders-content">
        <div v-if="loading" class="flex justify-center py-8">
          <Loader2 class="w-8 h-8 animate-spin text-green-500" />
        </div>
        
        <div v-else-if="filteredReminders.length === 0" class="text-center py-8 text-gray-500">
          暂无提醒
        </div>

        <div v-else class="overflow-x-auto">
          <table class="reminders-table w-full">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50">
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">类型</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[120px]">宠物</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 min-w-[200px]">提醒内容</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[180px]">提醒时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[100px]">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-600 w-[220px]">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="row in filteredReminders" 
                :key="row.id"
                class="border-b border-gray-100 hover:bg-gray-50"
              >
                <td class="px-4 py-3">
                  <Badge 
                    class="text-xs"
                    :style="{ backgroundColor: getTypeColor(row.reminderType) + '20', color: getTypeColor(row.reminderType), borderColor: getTypeColor(row.reminderType) }"
                  >
                    {{ getTypeLabel(row.reminderType) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="pet-cell flex items-center gap-2">
                    <Avatar class="w-8 h-8" :src="pets.find(p => p.id === row.petId)?.avatar" />
                    <span>{{ row.petName }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="reminder-content flex flex-col gap-1">
                    <div class="reminder-title font-medium text-gray-800">{{ row.reminderTitle }}</div>
                    <div class="reminder-desc text-xs text-gray-500" v-if="row.reminderContent">{{ row.reminderContent }}</div>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="datetime-cell flex items-center gap-2 text-sm text-gray-600">
                    <Calendar class="w-4 h-4" />
                    <span>{{ row.reminderTime }}</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <Badge :class="getStatusTagType(row.status)" class="text-xs">
                    {{ getStatusText(row.status) }}
                  </Badge>
                </td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <Button
                      v-if="row.status === 'pending'"
                      variant="ghost"
                      size="sm"
                      class="flex items-center gap-1 text-green-600 hover:text-green-700 hover:bg-green-50"
                      @click="handleMarkCompleted(row)"
                    >
                      <Check class="w-4 h-4" />
                      完成
                    </Button>
                    <Button
                      v-if="row.status === 'pending'"
                      variant="ghost"
                      size="sm"
                      class="flex items-center gap-1 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                      @click="handleMarkSent(row)"
                    >
                      已提醒
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      class="flex items-center gap-1"
                      @click="handleEdit(row)"
                    >
                      <Pencil class="w-4 h-4" />
                      编辑
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      class="flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-50"
                      @click="handleDelete(row)"
                    >
                      <Trash2 class="w-4 h-4" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination-container flex justify-end mt-6 py-4">
          <div class="flex items-center gap-4">
            <span class="text-sm text-gray-600">共 {{ total }} 条</span>
            <Select :model-value="String(pageSize)" @update:model-value="handleSizeChange(Number($event))">
              <SelectTrigger class="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 条/页</SelectItem>
                <SelectItem value="20">20 条/页</SelectItem>
                <SelectItem value="50">50 条/页</SelectItem>
                <SelectItem value="100">100 条/页</SelectItem>
              </SelectContent>
            </Select>
            
            <div class="flex items-center gap-1">
              <Button 
                variant="outline" 
                size="icon" 
                :disabled="currentPage === 1"
                @click="handlePageChange(currentPage - 1)"
              >
                <ChevronLeft class="w-4 h-4" />
              </Button>
              
              <template v-for="page in totalPages" :key="page">
                <Button
                  v-if="page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)"
                  :variant="page === currentPage ? 'default' : 'outline'"
                  size="icon"
                  @click="handlePageChange(page)"
                >
                  {{ page }}
                </Button>
                <span v-else-if="page === currentPage - 2 || page === currentPage + 2" class="px-2">...</span>
              </template>
              
              <Button 
                variant="outline" 
                size="icon" 
                :disabled="currentPage === totalPages"
                @click="handlePageChange(currentPage + 1)"
              >
                <ChevronRight class="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Dialog v-model:open="dialogVisible" @update:open="(v) => !v && resetForm()">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">宠物 <span class="text-red-500">*</span></label>
            <Select v-model="reminderForm.petId" class="flex-1">
              <SelectTrigger>
                <SelectValue placeholder="请选择宠物" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  v-for="pet in pets" 
                  :key="pet.id" 
                  :value="String(pet.id)"
                >
                  <div class="pet-option flex items-center gap-2">
                    <Avatar class="w-6 h-6" :src="pet.avatar" />
                    {{ pet.name }}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">提醒类型 <span class="text-red-500">*</span></label>
            <Select v-model="reminderForm.reminderType" class="flex-1">
              <SelectTrigger>
                <SelectValue placeholder="请选择提醒类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem 
                  v-for="type in reminderTypes" 
                  :key="type.value" 
                  :value="type.value"
                >
                  {{ type.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">提醒标题 <span class="text-red-500">*</span></label>
            <Input
              v-model="reminderForm.reminderTitle"
              placeholder="请输入提醒标题"
              maxlength="100"
              class="flex-1"
            />
          </div>

          <div class="flex items-start gap-4">
            <label class="w-[100px] text-sm text-gray-600 mt-2">提醒内容</label>
            <textarea
              v-model="reminderForm.reminderContent"
              placeholder="请输入提醒内容（选填）"
              maxlength="500"
              rows="3"
              class="flex-1 flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">提醒时间 <span class="text-red-500">*</span></label>
            <Input
              v-model="reminderForm.reminderTime"
              type="datetime-local"
              class="flex-1"
            />
          </div>

          <div class="flex items-center gap-4">
            <label class="w-[100px] text-sm text-gray-600">重复模式</label>
            <Select v-model="reminderForm.repeatType" class="flex-1">
              <SelectTrigger>
                <SelectValue placeholder="请选择重复模式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">不重复</SelectItem>
                <SelectItem 
                  v-for="pattern in recurringPatterns" 
                  :key="pattern.value" 
                  :value="pattern.value"
                >
                  {{ pattern.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button @click="handleSubmit">确定</Button>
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
  .reminder-page {
    padding: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-row > * {
    width: 100% !important;
  }
}
</style>
