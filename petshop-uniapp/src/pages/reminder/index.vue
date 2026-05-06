<script setup lang="ts">
/**
 * 提醒服务页面
 * 显示提醒列表，支持创建、编辑、删除提醒
 */
import { ref, computed, onMounted } from 'vue'
import { getUserReminders, getUserPets, createReminder, updateReminder, deleteReminder, type Reminder, type Pet } from '@/api/reminder'

const loading = ref(false)
const reminders = ref<Reminder[]>([])
const pets = ref<Pet[]>([])
const selectedPetId = ref<string>('all')
const selectedType = ref<string>('all')
const selectedStatus = ref<string>('all')
const showAddDialog = ref(false)
const editMode = ref(false)
const currentReminderId = ref<number | null>(null)

const reminderForm = ref({
  petId: '',
  reminderType: 'vaccination',
  reminderTitle: '',
  reminderContent: '',
  reminderTime: '',
  repeatType: 'none'
})

const reminderTypes = [
  { value: 'vaccination', label: '疫苗接种', color: '#22c55e' },
  { value: 'deworming', label: '驱虫提醒', color: '#3b82f6' },
  { value: 'checkup', label: '体检提醒', color: '#f59e0b' },
  { value: 'medication', label: '用药提醒', color: '#a855f7' },
  { value: 'other', label: '其他', color: '#6b7280' }
]

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待提醒' },
  { value: 'reminded', label: '已提醒' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const filteredReminders = computed(() => {
  let filtered = reminders.value

  if (selectedPetId.value !== 'all') {
    filtered = filtered.filter(r => String(r.petId) === selectedPetId.value)
  }

  if (selectedType.value !== 'all') {
    filtered = filtered.filter(r => r.reminderType === selectedType.value)
  }

  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(r => r.status === selectedStatus.value)
  }

  return filtered.sort((a, b) => {
    return new Date(b.reminderTime).getTime() - new Date(a.reminderTime).getTime()
  })
})

const getTypeLabel = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.label || type
}

const getTypeColor = (type: string) => {
  const item = reminderTypes.find(t => t.value === type)
  return item?.color || '#666666'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待提醒',
    reminded: '已提醒',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    pending: '#3b82f6',
    reminded: '#f59e0b',
    completed: '#22c55e',
    cancelled: '#999999'
  }
  return map[status] || '#999999'
}

const fetchReminders = async () => {
  loading.value = true
  try {
    const res = await getUserReminders()
    reminders.value = (res as any)?.data || res || []
  } catch (error) {
    console.error('获取提醒列表失败', error)
    uni.showToast({
      title: '获取提醒列表失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
  } catch (error) {
    console.error('获取宠物列表失败', error)
  }
}

const handleAdd = () => {
  editMode.value = false
  currentReminderId.value = null
  reminderForm.value = {
    petId: '',
    reminderType: 'vaccination',
    reminderTitle: '',
    reminderContent: '',
    reminderTime: '',
    repeatType: 'none'
  }
  showAddDialog.value = true
}

const handleEdit = (reminder: Reminder) => {
  editMode.value = true
  currentReminderId.value = reminder.id || null
  reminderForm.value = {
    petId: String(reminder.petId),
    reminderType: reminder.reminderType,
    reminderTitle: reminder.reminderTitle,
    reminderContent: reminder.reminderContent || '',
    reminderTime: reminder.reminderTime,
    repeatType: reminder.repeatType || 'none'
  }
  showAddDialog.value = true
}

const handleDelete = async (reminder: Reminder) => {
  uni.showModal({
    title: '删除确认',
    content: '确定要删除该提醒吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          if (reminder.id) {
            await deleteReminder(reminder.id)
            uni.showToast({
              title: '删除成功',
              icon: 'success'
            })
            fetchReminders()
          }
        } catch (error) {
          console.error('删除失败', error)
          uni.showToast({
            title: '删除失败',
            icon: 'none'
          })
        }
      }
    }
  })
}

const handleSubmit = async () => {
  if (!reminderForm.value.petId) {
    uni.showToast({
      title: '请选择宠物',
      icon: 'none'
    })
    return
  }
  if (!reminderForm.value.reminderTitle) {
    uni.showToast({
      title: '请输入提醒标题',
      icon: 'none'
    })
    return
  }
  if (!reminderForm.value.reminderTime) {
    uni.showToast({
      title: '请选择提醒时间',
      icon: 'none'
    })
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

    if (editMode.value && currentReminderId.value) {
      await updateReminder(currentReminderId.value, data)
      uni.showToast({
        title: '更新成功',
        icon: 'success'
      })
    } else {
      await createReminder(data)
      uni.showToast({
        title: '添加成功',
        icon: 'success'
      })
    }
    showAddDialog.value = false
    fetchReminders()
  } catch (error) {
    console.error('提交失败', error)
    uni.showToast({
      title: editMode.value ? '更新失败' : '添加失败',
      icon: 'none'
    })
  }
}

const handleMarkCompleted = async (reminder: Reminder) => {
  try {
    if (reminder.id) {
      await updateReminder(reminder.id, { status: 'completed' })
      uni.showToast({
        title: '已标记为已完成',
        icon: 'success'
      })
      fetchReminders()
    }
  } catch (error) {
    console.error('操作失败', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

const handlePetChange = (event: any) => {
  selectedPetId.value = event.detail.value
}

const handleTypeChange = (event: any) => {
  selectedType.value = event.detail.value
}

const handleStatusChange = (event: any) => {
  selectedStatus.value = event.detail.value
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

onMounted(() => {
  fetchReminders()
  fetchPets()
})
</script>

<template>
  <view class="reminder-page">
    <view class="page-header">
      <text class="page-title">提醒管理</text>
      <text class="page-desc">管理宠物的疫苗接种、驱虫、体检等提醒</text>
    </view>

    <view class="filter-section">
      <view class="filter-row">
        <picker :value="selectedPetId" :range="[ {name: '全部'}, ...pets]" range-key="name" @change="handlePetChange">
          <view class="filter-picker">
            <text class="filter-text">{{ selectedPetId === 'all' ? '全部宠物' : pets.find(p => String(p.id) === selectedPetId)?.name }}</text>
          </view>
        </picker>

        <picker :value="selectedType" :range="[{value: 'all', label: '全部类型'}, ...reminderTypes]" range-key="label" @change="handleTypeChange">
          <view class="filter-picker">
            <text class="filter-text">{{ selectedType === 'all' ? '全部类型' : reminderTypes.find(t => t.value === selectedType)?.label }}</text>
          </view>
        </picker>

        <picker :value="selectedStatus" :range="statusOptions" range-key="label" @change="handleStatusChange">
          <view class="filter-picker">
            <text class="filter-text">{{ statusOptions.find(s => s.value === selectedStatus)?.label || '状态' }}</text>
          </view>
        </picker>
      </view>
    </view>

    <view class="reminders-content">
      <view v-if="loading" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="filteredReminders.length === 0" class="empty-container">
        <text class="empty-text">暂无提醒</text>
      </view>

      <view v-else class="reminders-list">
        <view
          v-for="reminder in filteredReminders"
          :key="reminder.id"
          class="reminder-card"
        >
          <view class="reminder-header">
            <view class="reminder-type" :style="{ backgroundColor: getTypeColor(reminder.reminderType) + '20' }">
              <text class="type-dot" :style="{ backgroundColor: getTypeColor(reminder.reminderType) }"></text>
              <text class="type-text">{{ getTypeLabel(reminder.reminderType) }}</text>
            </view>
            <view
              class="status-badge"
              :style="{ backgroundColor: getStatusColor(reminder.status) + '20', color: getStatusColor(reminder.status) }"
            >
              {{ getStatusText(reminder.status) }}
            </view>
          </view>

          <view class="reminder-body">
            <text class="reminder-title">{{ reminder.reminderTitle }}</text>
            <text v-if="reminder.reminderContent" class="reminder-content">{{ reminder.reminderContent }}</text>
          </view>

          <view class="reminder-footer">
            <view class="reminder-info">
              <text class="pet-name">{{ reminder.petName }}</text>
              <text class="reminder-time">{{ formatDate(reminder.reminderTime) }}</text>
            </view>
            <view class="reminder-actions">
              <button
                v-if="reminder.status === 'pending'"
                class="action-btn complete"
                @click="handleMarkCompleted(reminder)"
              >
                完成
              </button>
              <button class="action-btn edit" @click="handleEdit(reminder)">
                编辑
              </button>
              <button class="action-btn delete" @click="handleDelete(reminder)">
                删除
              </button>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="add-button" @click="handleAdd">
      <text class="add-icon">+</text>
    </view>

    <view v-if="showAddDialog" class="dialog-mask" @click="showAddDialog = false">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">{{ editMode ? '编辑提醒' : '添加提醒' }}</text>
          <text class="dialog-close" @click="showAddDialog = false">×</text>
        </view>

        <view class="dialog-body">
          <view class="form-item">
            <text class="form-label">宠物 <text class="required">*</text></text>
            <picker :value="reminderForm.petId" :range="pets" range-key="name" @change="(e: any) => reminderForm.petId = String(pets[e.detail.value].id)">
              <view class="form-picker">
                <text class="form-picker-text">{{ pets.find(p => String(p.id) === reminderForm.petId)?.name || '请选择宠物' }}</text>
              </view>
            </picker>
          </view>

          <view class="form-item">
            <text class="form-label">提醒类型 <text class="required">*</text></text>
            <picker :value="reminderForm.reminderType" :range="reminderTypes" range-key="label" @change="(e: any) => reminderForm.reminderType = reminderTypes[e.detail.value].value">
              <view class="form-picker">
                <text class="form-picker-text">{{ reminderTypes.find(t => t.value === reminderForm.reminderType)?.label }}</text>
              </view>
            </picker>
          </view>

          <view class="form-item">
            <text class="form-label">提醒标题 <text class="required">*</text></text>
            <input
              v-model="reminderForm.reminderTitle"
              class="form-input"
              placeholder="请输入提醒标题"
              maxlength="50"
            />
          </view>

          <view class="form-item">
            <text class="form-label">提醒内容</text>
            <textarea
              v-model="reminderForm.reminderContent"
              class="form-textarea"
              placeholder="请输入提醒内容（选填）"
              maxlength="200"
              :maxlength="-1"
            />
          </view>

          <view class="form-item">
            <text class="form-label">提醒时间 <text class="required">*</text></text>
            <picker mode="dateTime" :value="reminderForm.reminderTime" @change="(e: any) => reminderForm.reminderTime = e.detail.value">
              <view class="form-picker">
                <text class="form-picker-text">{{ reminderForm.reminderTime || '请选择提醒时间' }}</text>
              </view>
            </picker>
          </view>

          <view class="form-item">
            <text class="form-label">重复模式</text>
            <picker :value="reminderForm.repeatType" :range="[{value: 'none', label: '不重复'}, {value: 'daily', label: '每天'}, {value: 'weekly', label: '每周'}, {value: 'monthly', label: '每月'}, {value: 'yearly', label: '每年'}]" range-key="label" @change="(e: any) => reminderForm.repeatType = [{value: 'none', label: '不重复'}, {value: 'daily', label: '每天'}, {value: 'weekly', label: '每周'}, {value: 'monthly', label: '每月'}, {value: 'yearly', label: '每年'}][e.detail.value].value">
              <view class="form-picker">
                <text class="form-picker-text">{{ [{value: 'none', label: '不重复'}, {value: 'daily', label: '每天'}, {value: 'weekly', label: '每周'}, {value: 'monthly', label: '每月'}, {value: 'yearly', label: '每年'}].find(r => r.value === reminderForm.repeatType)?.label }}</text>
              </view>
            </picker>
          </view>
        </view>

        <view class="dialog-footer">
          <button class="dialog-btn cancel" @click="showAddDialog = false">取消</button>
          <button class="dialog-btn confirm" @click="handleSubmit">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.reminder-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 160rpx;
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

.filter-section {
  background-color: #ffffff;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.filter-row {
  display: flex;
  gap: 20rpx;
}

.filter-picker {
  flex: 1;
  padding: 20rpx 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  text-align: center;
}

.filter-text {
  font-size: 26rpx;
  color: #333333;
}

.reminders-content {
  padding: 24rpx 30rpx;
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

.reminders-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.reminder-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.reminder-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.reminder-type {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  padding: 12rpx 24rpx;
  border-radius: 20rpx;
}

.type-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
}

.type-text {
  font-size: 24rpx;
  color: #333333;
  font-weight: 500;
}

.status-badge {
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}

.reminder-body {
  margin-bottom: 24rpx;
}

.reminder-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 12rpx;
}

.reminder-content {
  display: block;
  font-size: 26rpx;
  color: #999999;
  line-height: 1.6;
}

.reminder-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.reminder-info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.pet-name {
  font-size: 26rpx;
  color: #666666;
  font-weight: 500;
}

.reminder-time {
  font-size: 22rpx;
  color: #999999;
}

.reminder-actions {
  display: flex;
  gap: 16rpx;
}

.action-btn {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  border: none;
}

.action-btn.complete {
  background-color: rgba(34, 197, 94, 0.1);
  color: #22c55e;
}

.action-btn.edit {
  background-color: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
}

.action-btn.delete {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.add-button {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.4);
}

.add-icon {
  font-size: 60rpx;
  color: #ffffff;
  font-weight: 300;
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

.form-item {
  margin-bottom: 32rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 16rpx;
}

.required {
  color: #ef4444;
}

.form-picker {
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
}

.form-picker-text {
  font-size: 28rpx;
  color: #333333;
}

.form-input,
.form-textarea {
  padding: 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.form-textarea {
  min-height: 160rpx;
}

.dialog-footer {
  display: flex;
  padding: 24rpx 32rpx;
  border-top: 1rpx solid #f0f0f0;
  gap: 24rpx;
}

.dialog-btn {
  flex: 1;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  border: none;
}

.dialog-btn.cancel {
  background-color: #f7f8fa;
  color: #666666;
}

.dialog-btn.confirm {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}
</style>
