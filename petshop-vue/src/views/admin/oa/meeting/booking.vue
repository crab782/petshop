<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMeetingRoomList,
  getAvailableTimeSlots,
  createMeeting,
  type MeetingRoom,
  type TimeSlot
} from '@/api/admin/oa/meeting'
import { Search, Refresh, Calendar, Clock, User, Check } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const meetingRoomList = ref<MeetingRoom[]>([])
const selectedRoomId = ref<number | null>(null)
const selectedDate = ref('')
const availableTimeSlots = ref<TimeSlot[]>([])
const selectedTimeSlot = ref<TimeSlot | null>(null)

const formData = ref({
  theme: '',
  type: 'internal',
  content: '',
  startTime: '',
  endTime: '',
  participantIds: [] as number[],
  participantNames: [] as string[]
})

const formRef = ref()

const typeOptions = [
  { value: 'internal', label: '内部会议' },
  { value: 'external', label: '外部会议' },
  { value: 'training', label: '培训会议' },
  { value: 'interview', label: '面试' },
  { value: 'video', label: '视频会议' },
  { value: 'other', label: '其他' }
]

const searchQuery = ref('')
const filterCapacity = ref('')
const filterFacilities = ref<string[]>([])

const facilityOptions = [
  '投影仪',
  '白板',
  '视频会议设备',
  '音响系统',
  '无线麦克风',
  '空调'
]

const rules = {
  theme: [{ required: true, message: '请输入会议主题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择会议类型', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const filteredRooms = computed(() => {
  let result = meetingRoomList.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(room =>
      room.name.toLowerCase().includes(query) ||
      room.location.toLowerCase().includes(query)
    )
  }
  
  if (filterCapacity.value) {
    const capacity = parseInt(filterCapacity.value)
    result = result.filter(room => room.capacity >= capacity)
  }
  
  if (filterFacilities.value.length > 0) {
    result = result.filter(room =>
      filterFacilities.value.every(f => room.facilities?.includes(f))
    )
  }
  
  return result
})

const selectedRoomInfo = computed(() => {
  return meetingRoomList.value.find(room => room.id === selectedRoomId.value)
})

const loadMeetingRooms = async () => {
  loading.value = true
  try {
    const response = await getMeetingRoomList({
      page: 1,
      pageSize: 100,
      status: 'available'
    })
    meetingRoomList.value = response.data || []
  } catch (error) {
    ElMessage.error('加载会议室列表失败')
    console.error('Error loading meeting rooms:', error)
  } finally {
    loading.value = false
  }
}

const loadAvailableTimeSlots = async () => {
  if (!selectedRoomId.value || !selectedDate.value) return
  
  try {
    const response = await getAvailableTimeSlots(selectedRoomId.value, selectedDate.value)
    availableTimeSlots.value = response || []
  } catch (error) {
    ElMessage.error('加载可用时间段失败')
    console.error('Error loading time slots:', error)
  }
}

const handleSearch = () => {
  // 筛选已在 filteredRooms 中处理
}

const handleReset = () => {
  searchQuery.value = ''
  filterCapacity.value = ''
  filterFacilities.value = []
}

const handleRoomSelect = (roomId: number) => {
  selectedRoomId.value = roomId
  if (selectedDate.value) {
    loadAvailableTimeSlots()
  }
}

const handleDateChange = () => {
  if (selectedRoomId.value) {
    loadAvailableTimeSlots()
  }
}

const handleTimeSlotSelect = (slot: TimeSlot) => {
  selectedTimeSlot.value = slot
  formData.value.startTime = slot.startTime
  formData.value.endTime = slot.endTime
}

const handleAddParticipant = () => {
  formData.value.participantIds.push(0)
  formData.value.participantNames.push('')
}

const handleRemoveParticipant = (index: number) => {
  formData.value.participantIds.splice(index, 1)
  formData.value.participantNames.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    if (!selectedRoomId.value) {
      ElMessage.warning('请选择会议室')
      return
    }
    
    if (!formData.value.startTime || !formData.value.endTime) {
      ElMessage.warning('请选择会议时间')
      return
    }
    
    submitting.value = true
    try {
      await createMeeting({
        roomId: selectedRoomId.value,
        theme: formData.value.theme,
        type: formData.value.type,
        content: formData.value.content,
        startTime: formData.value.startTime,
        endTime: formData.value.endTime,
        participantIds: formData.value.participantIds.filter(id => id > 0)
      })
      ElMessage.success('会议创建成功')
      router.push('/admin/oa/meeting')
    } catch (error) {
      ElMessage.error('创建会议失败')
      console.error('Error creating meeting:', error)
    } finally {
      submitting.value = false
    }
  })
}

const handleCancel = () => {
  router.push('/admin/oa/meeting')
}

const formatTime = (timeString: string) => {
  if (!timeString) return ''
  const date = new Date(timeString)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const isTimeSlotSelected = (slot: TimeSlot) => {
  return selectedTimeSlot.value?.startTime === slot.startTime &&
         selectedTimeSlot.value?.endTime === slot.endTime
}

onMounted(() => {
  const today = new Date().toISOString().split('T')[0]
  selectedDate.value = today
  loadMeetingRooms()
})
</script>

<template>
  <div class="meeting-booking">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa' }">OA 管理</el-breadcrumb-item>
      <el-breadcrumb-item :to="{ path: '/admin/oa/meeting' }">会议管理</el-breadcrumb-item>
      <el-breadcrumb-item>预订会议室</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="form-card">
      <template #header>
        <div class="card-header">
          <h2>预订会议室</h2>
          <el-button @click="handleCancel">
            返回列表
          </el-button>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="booking-form"
      >
        <el-form-item label="会议主题" prop="theme">
          <el-input
            v-model="formData.theme"
            placeholder="请输入会议主题"
            clearable
            style="width: 400px"
          />
        </el-form-item>

        <el-form-item label="会议类型" prop="type">
          <el-select
            v-model="formData.type"
            placeholder="请选择会议类型"
            style="width: 200px"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="会议内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="4"
            placeholder="请输入会议内容（可选）"
            style="width: 600px"
          />
        </el-form-item>

        <el-form-item label="选择会议室" required>
          <div class="room-selector">
            <el-card
              v-for="room in filteredRooms"
              :key="room.id"
              :class="['room-card', { selected: selectedRoomId === room.id }]"
              shadow="hover"
              @click="handleRoomSelect(room.id)"
            >
              <div class="room-info">
                <div class="room-header">
                  <h4>{{ room.name }}</h4>
                  <el-tag v-if="selectedRoomId === room.id" type="success" size="small">
                    已选择
                  </el-tag>
                </div>
                <div class="room-detail">
                  <span><el-icon><Calendar /></el-icon> {{ room.code }}</span>
                  <span><el-icon><Clock /></el-icon> {{ room.location }}</span>
                </div>
                <div class="room-detail">
                  <span><el-icon><User /></el-icon> 容纳：{{ room.capacity }}人</span>
                </div>
                <div class="room-facilities" v-if="room.facilities && room.facilities.length > 0">
                  <el-tag
                    v-for="(facility, index) in room.facilities.slice(0, 3)"
                    :key="index"
                    size="small"
                    class="facility-tag"
                  >
                    {{ facility }}
                  </el-tag>
                  <el-tag
                    v-if="room.facilities.length > 3"
                    size="small"
                    class="facility-tag"
                  >
                    +{{ room.facilities.length - 3 }}
                  </el-tag>
                </div>
              </div>
            </el-card>
          </div>
        </el-form-item>

        <el-form-item label="会议日期" required>
          <el-date-picker
            v-model="selectedDate"
            type="date"
            placeholder="选择日期"
            :disabled-date="(date: Date) => date.getTime() < Date.now() - 86400000"
            @change="handleDateChange"
            style="width: 200px"
          />
        </el-form-item>

        <el-form-item label="会议时间" required v-if="selectedRoomId && selectedDate">
          <div class="time-slots" v-loading="loading">
            <el-empty v-if="availableTimeSlots.length === 0" description="暂无可用时间段" />
            <div
              v-for="(slot, index) in availableTimeSlots"
              :key="index"
              :class="['time-slot', { selected: isTimeSlotSelected(slot) }]"
              @click="handleTimeSlotSelect(slot)"
            >
              <div class="time-text">
                {{ formatTime(slot.startTime) }} - {{ formatTime(slot.endTime) }}
              </div>
              <el-icon v-if="isTimeSlotSelected(slot)" class="check-icon"><Check /></el-icon>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="参会人员">
          <div class="participants-list">
            <div
              v-for="(name, index) in formData.participantNames"
              :key="index"
              class="participant-item"
            >
              <el-input
                v-model="formData.participantNames[index]"
                placeholder="请输入参会人员姓名"
                style="width: 200px"
              />
              <el-button
                type="danger"
                size="small"
                @click="handleRemoveParticipant(index)"
              >
                移除
              </el-button>
            </div>
            <el-button type="primary" plain @click="handleAddParticipant">
              添加参会人员
            </el-button>
          </div>
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button type="primary" @click="handleSubmit" :loading="submitting">
              提交预订
            </el-button>
            <el-button @click="handleCancel">
              取消
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="info-card" v-if="selectedRoomInfo">
      <template #header>
        <h3>会议室详情</h3>
      </template>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="会议室名称">{{ selectedRoomInfo.name }}</el-descriptions-item>
        <el-descriptions-item label="会议室编号">{{ selectedRoomInfo.code }}</el-descriptions-item>
        <el-descriptions-item label="位置">{{ selectedRoomInfo.location }}</el-descriptions-item>
        <el-descriptions-item label="容纳人数">{{ selectedRoomInfo.capacity }}人</el-descriptions-item>
        <el-descriptions-item label="设施">
          <div class="facilities-detail">
            <el-tag
              v-for="(facility, index) in selectedRoomInfo.facilities"
              :key="index"
              size="small"
            >
              {{ facility }}
            </el-tag>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="描述">
          {{ selectedRoomInfo.description || '暂无描述' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.meeting-booking {
  padding: 0;
}

.form-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #333;
}

.booking-form {
  max-width: 800px;
}

.room-selector {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  width: 100%;
}

.room-card {
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.room-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.room-card.selected {
  border-color: var(--el-color-primary);
  background-color: #ecf5ff;
}

.room-info {
  padding: 12px;
}

.room-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.room-header h4 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.room-detail {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
  font-size: 13px;
  color: #666;
}

.room-detail span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.room-facilities {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.facility-tag {
  background-color: #f5f7fa;
  color: #606266;
}

.time-slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
  width: 100%;
  min-height: 100px;
}

.time-slot {
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-slot:hover {
  border-color: var(--el-color-primary);
  background-color: #ecf5ff;
}

.time-slot.selected {
  border-color: var(--el-color-primary);
  background-color: #ecf5ff;
}

.time-text {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.check-icon {
  color: var(--el-color-success);
  font-size: 20px;
}

.participants-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.participant-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding-top: 20px;
}

.info-card {
  margin-top: 20px;
  margin-bottom: 20px;
}

.info-card h3 {
  margin: 0;
  font-size: 16px;
  color: #333;
}

.facilities-detail {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

@media (max-width: 768px) {
  .room-selector {
    grid-template-columns: 1fr;
  }
  
  .time-slots {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
