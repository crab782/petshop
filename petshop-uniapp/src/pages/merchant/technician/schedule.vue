<template>
  <view class="schedule-page">
    <!-- 统计卡片 -->
    <view class="stats-container">
      <view class="stat-card">
        <view class="stat-icon bg-blue">
          <text class="iconfont">📅</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.totalSchedules }}</text>
          <text class="stat-label">总排班数</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-green">
          <text class="iconfont">⏰</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.totalWorkHours }}</text>
          <text class="stat-label">总工时</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-orange">
          <text class="iconfont">📊</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.avgWorkHours }}</text>
          <text class="stat-label">人均工时</text>
        </view>
      </view>
      <view class="stat-card">
        <view class="stat-icon bg-red">
          <text class="iconfont">📈</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ stats.utilizationRate }}%</text>
          <text class="stat-label">利用率</text>
        </view>
      </view>
    </view>

    <!-- 筛选和视图切换 -->
    <view class="filter-container">
      <view class="view-tabs">
        <view
          v-for="item in viewOptions"
          :key="item.value"
          :class="['tab-item', viewMode === item.value ? 'active' : '']"
          @click="handleViewModeChange(item.value)"
        >
          {{ item.label }}
        </view>
      </view>
      <view class="filter-actions">
        <view class="date-nav">
          <text class="nav-btn" @click="handlePrev">‹</text>
          <text class="date-label" @click="handleToday">{{ currentDateLabel }}</text>
          <text class="nav-btn" @click="handleNext">›</text>
        </view>
        <button class="add-btn" @click="handleCreateSchedule">
          <text class="btn-icon">+</text>
          <text>添加排班</text>
        </button>
      </view>
    </view>

    <!-- 技师筛选 -->
    <view class="technician-filter">
      <scroll-view scroll-x class="tech-scroll">
        <view class="tech-options">
          <view
            :class="['tech-option', !filterTechnicianId ? 'active' : '']"
            @click="handleTechnicianFilter(undefined)"
          >
            全部技师
          </view>
          <view
            v-for="tech in technicians"
            :key="tech.id"
            :class="['tech-option', filterTechnicianId === tech.id ? 'active' : '']"
            @click="handleTechnicianFilter(tech.id)"
          >
            {{ tech.name }}
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 月视图 -->
    <view v-if="viewMode === 'month'" class="month-view">
      <view class="calendar-header">
        <text v-for="day in weekDayNames" :key="day" class="weekday-name">{{ day }}</text>
      </view>
      <view class="calendar-grid">
        <view
          v-for="(week, weekIdx) in monthDays"
          :key="weekIdx"
          class="calendar-row"
        >
          <view
            v-for="(day, dayIdx) in week"
            :key="dayIdx"
            :class="[
              'calendar-day',
              day.isToday ? 'today' : '',
              !day.isCurrentMonth ? 'other-month' : ''
            ]"
          >
            <text v-if="day.isCurrentMonth" :class="['day-number', day.isToday ? 'today-text' : '']">
              {{ day.day }}
            </text>
            <view class="day-schedules">
              <view
                v-for="schedule in getSchedulesForDate(day.date)"
                :key="schedule.id"
                :class="['schedule-tag', getShiftTypeClass(schedule.shiftType)]"
                @click="handleEditSchedule(schedule)"
              >
                <text class="schedule-tech">{{ schedule.technicianName }}</text>
                <text class="schedule-time">{{ schedule.startTime }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 周视图 -->
    <view v-else-if="viewMode === 'week'" class="week-view">
      <view class="week-header">
        <view class="time-column">时间</view>
        <view
          v-for="day in weekDays"
          :key="day.date"
          :class="['day-column', day.isToday ? 'today' : '']"
        >
          <text class="day-label">{{ getDayLabel(day.date) }}</text>
        </view>
      </view>
      <view class="week-body">
        <view
          v-for="slot in timeSlots"
          :key="slot.time"
          class="time-row"
        >
          <view class="time-cell">{{ slot.time }}</view>
          <view
            v-for="day in weekDays"
            :key="day.date"
            :class="['schedule-cell', day.isToday ? 'today' : '']"
          >
            <view
              v-for="schedule in getWeekSchedules(day.date, slot.time)"
              :key="schedule.id"
              :class="['schedule-item', getShiftTypeClass(schedule.shiftType)]"
              @click="handleEditSchedule(schedule)"
            >
              <text class="tech-name">{{ schedule.technicianName }}</text>
              <text class="shift-label">{{ getShiftTypeLabel(schedule.shiftType) }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 日视图 -->
    <view v-else-if="viewMode === 'day'" class="day-view">
      <view class="day-header">
        <view class="time-column">时间段</view>
        <view
          v-for="tech in filteredTechnicians"
          :key="tech.id"
          class="tech-column"
        >
          <text class="tech-name-header">{{ tech.name }}</text>
        </view>
      </view>
      <view class="day-body">
        <view
          v-for="slot in dayScheduleData"
          :key="slot.timeSlot"
          class="time-row"
        >
          <view class="time-cell">{{ slot.timeSlot }}</view>
          <view
            v-for="tech in filteredTechnicians"
            :key="tech.id"
            class="schedule-cell"
          >
            <view
              v-if="slot.schedules[tech.id]"
              :class="['schedule-item', getShiftTypeClass(slot.schedules[tech.id].shiftType)]"
              @click="handleEditSchedule(slot.schedules[tech.id])"
            >
              <text class="shift-label">{{ getShiftTypeLabel(slot.schedules[tech.id].shiftType) }}</text>
              <text class="time-range">{{ slot.schedules[tech.id].startTime }} - {{ slot.schedules[tech.id].endTime }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 排班弹窗 -->
    <view v-if="dialogVisible" class="dialog-overlay" @click="handleDialogClose">
      <view class="dialog-content" @click.stop>
        <view class="dialog-header">
          <text class="dialog-title">{{ isEditing ? '编辑排班' : '添加排班' }}</text>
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
              :disabled="isEditing"
            >
              <view class="picker-input">
                <text>{{ selectedTechnician ? selectedTechnician.name : '请选择技师' }}</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">工作日期</text>
            <picker
              mode="date"
              :value="scheduleForm.workDate"
              @change="handleWorkDateChange"
            >
              <view class="picker-input">
                <text>{{ scheduleForm.workDate || '请选择日期' }}</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="form-label">班次类型</text>
            <picker
              :range="shiftTypeOptions"
              range-key="label"
              :value="shiftTypePickerIndex"
              @change="handleShiftTypePickerChange"
            >
              <view class="picker-input">
                <text>{{ currentShiftTypeLabel }}</text>
              </view>
            </picker>
          </view>
          <view class="form-row">
            <view class="form-item half">
              <text class="form-label">开始时间</text>
              <picker
                mode="time"
                :value="scheduleForm.startTime"
                @change="handleStartTimeChange"
              >
                <view class="picker-input">
                  <text>{{ scheduleForm.startTime || '选择时间' }}</text>
                </view>
              </picker>
            </view>
            <view class="form-item half">
              <text class="form-label">结束时间</text>
              <picker
                mode="time"
                :value="scheduleForm.endTime"
                @change="handleEndTimeChange"
              >
                <view class="picker-input">
                  <text>{{ scheduleForm.endTime || '选择时间' }}</text>
                </view>
              </picker>
            </view>
          </view>
          <view class="form-item">
            <text class="form-label">工作时长（小时）</text>
            <input
              v-model.number="scheduleForm.workHours"
              type="number"
              class="form-input"
              placeholder="请输入工作时长"
            />
          </view>
          <view class="form-item">
            <text class="form-label">备注</text>
            <textarea
              v-model="scheduleForm.notes"
              class="form-textarea"
              placeholder="请输入备注"
              maxlength="200"
            />
          </view>
        </view>
        <view class="dialog-footer">
          <button class="btn-cancel" @click="handleDialogClose">取消</button>
          <button class="btn-confirm" @click="handleSubmitSchedule" :disabled="submitting">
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
  TechnicianSchedule,
  ScheduleStats,
  ShiftType,
  CreateScheduleParams,
  UpdateScheduleParams
} from '@/api/merchant-pms-schedule'
import {
  getScheduleList,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getScheduleStats,
  checkScheduleConflict
} from '@/api/merchant-pms-schedule'
import { getTechnicianList } from '@/api/merchant-pms'
import { useMerchantStore } from '@/stores/merchant'

const merchantStore = useMerchantStore()

const loading = ref(false)
const submitting = ref(false)
const viewMode = ref<'day' | 'week' | 'month'>('month')
const currentDate = ref(new Date())
const filterTechnicianId = ref<number | undefined>()
const technicians = ref<any[]>([])
const schedules = ref<TechnicianSchedule[]>([])
const stats = ref<ScheduleStats>({
  totalSchedules: 0,
  totalWorkHours: 0,
  avgWorkHours: 0,
  utilizationRate: 0,
  byTechnician: [],
  byDate: []
})

const dialogVisible = ref(false)
const isEditing = ref(false)

const scheduleForm = reactive({
  id: undefined as number | undefined,
  technicianId: undefined as number | undefined,
  workDate: dayjs().format('YYYY-MM-DD'),
  shiftType: 'morning' as ShiftType,
  startTime: '09:00',
  endTime: '18:00',
  workHours: 8,
  notes: ''
})

const viewOptions = [
  { label: '日视图', value: 'day' },
  { label: '周视图', value: 'week' },
  { label: '月视图', value: 'month' }
]

const weekDayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

const shiftTypeOptions = [
  { label: '早班', value: 'morning' },
  { label: '中班', value: 'afternoon' },
  { label: '晚班', value: 'evening' },
  { label: '全天', value: 'full_day' },
  { label: '弹性', value: 'flexible' }
]

const timeSlots = computed(() => {
  const slots = []
  for (let hour = 0; hour < 24; hour++) {
    slots.push({ time: `${hour.toString().padStart(2, '0')}:00` })
  }
  return slots
})

const currentDateLabel = computed(() => {
  if (viewMode.value === 'month') {
    return dayjs(currentDate.value).format('YYYY 年 MM 月')
  } else if (viewMode.value === 'week') {
    const startOfWeek = dayjs(currentDate.value).startOf('week')
    const endOfWeek = dayjs(currentDate.value).endOf('week')
    return `${startOfWeek.format('YYYY-MM-DD')} 至 ${endOfWeek.format('YYYY-MM-DD')}`
  } else {
    return dayjs(currentDate.value).format('YYYY 年 MM 月 DD 日')
  }
})

const weekDays = computed(() => {
  const startOfWeek = dayjs(currentDate.value).startOf('week')
  const days = []
  for (let i = 0; i < 7; i++) {
    const date = startOfWeek.add(i, 'day')
    days.push({
      date: date.format('YYYY-MM-DD'),
      dayOfWeek: i,
      isToday: date.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD')
    })
  }
  return days
})

const monthDays = computed(() => {
  const startOfMonth = dayjs(currentDate.value).startOf('month')
  const endOfMonth = dayjs(currentDate.value).endOf('month')
  const daysInMonth = endOfMonth.date()
  const startDayOfWeek = startOfMonth.day()
  const totalDays = daysInMonth + startDayOfWeek
  const rows = Math.ceil(totalDays / 7)
  const calendarDays = []

  for (let row = 0; row < rows; row++) {
    const weekDays = []
    for (let col = 0; col < 7; col++) {
      const dayIndex = row * 7 + col
      const day = dayIndex - startDayOfWeek + 1

      if (day >= 1 && day <= daysInMonth) {
        const dateObj = startOfMonth.date(day)
        weekDays.push({
          date: dateObj.format('YYYY-MM-DD'),
          day,
          isToday: dateObj.format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD'),
          isCurrentMonth: true
        })
      } else {
        weekDays.push({
          date: '',
          day,
          isToday: false,
          isCurrentMonth: false
        })
      }
    }
    calendarDays.push(weekDays)
  }

  return calendarDays
})

const dayScheduleData = computed(() => {
  const dateStr = dayjs(currentDate.value).format('YYYY-MM-DD')
  const daySchedules = schedules.value.filter(s => s.workDate === dateStr)

  const timeSlots = []
  for (let hour = 0; hour < 24; hour++) {
    const timeSlot = `${hour.toString().padStart(2, '0')}:00-${(hour + 1).toString().padStart(2, '0')}:00`
    const schedulesInSlot: Record<number, TechnicianSchedule> = {}

    daySchedules.forEach(schedule => {
      const scheduleHour = parseInt(schedule.startTime.split(':')[0])
      if (scheduleHour === hour) {
        schedulesInSlot[schedule.technicianId] = schedule
      }
    })

    timeSlots.push({
      timeSlot,
      schedules: schedulesInSlot
    })
  }
  return timeSlots
})

const filteredTechnicians = computed(() => {
  if (filterTechnicianId.value) {
    return technicians.value.filter(t => t.id === filterTechnicianId.value)
  }
  return technicians.value
})

const technicianPickerIndex = computed(() => {
  if (!scheduleForm.technicianId) return 0
  return technicians.value.findIndex(t => t.id === scheduleForm.technicianId)
})

const selectedTechnician = computed(() => {
  if (!scheduleForm.technicianId) return null
  return technicians.value.find(t => t.id === scheduleForm.technicianId) || null
})

const shiftTypePickerIndex = computed(() => {
  return shiftTypeOptions.findIndex(s => s.value === scheduleForm.shiftType)
})

const currentShiftTypeLabel = computed(() => {
  const option = shiftTypeOptions.find(s => s.value === scheduleForm.shiftType)
  return option ? option.label : '请选择班次'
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

const fetchSchedules = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (filterTechnicianId.value) {
      params.technicianId = filterTechnicianId.value
    }

    if (viewMode.value === 'month') {
      const startOfMonth = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD')
      const endOfMonth = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD')
      params.startDate = startOfMonth
      params.endDate = endOfMonth
    } else if (viewMode.value === 'week') {
      const startOfWeek = dayjs(currentDate.value).startOf('week').format('YYYY-MM-DD')
      const endOfWeek = dayjs(currentDate.value).endOf('week').format('YYYY-MM-DD')
      params.startDate = startOfWeek
      params.endDate = endOfWeek
    } else {
      params.startDate = dayjs(currentDate.value).format('YYYY-MM-DD')
      params.endDate = dayjs(currentDate.value).format('YYYY-MM-DD')
    }

    const res = await getScheduleList(params)
    schedules.value = res || []
    calculateStats()
  } catch (error) {
    console.error('获取排班列表失败:', error)
    uni.showToast({ title: '获取排班列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const calculateStats = () => {
  const totalSchedules = schedules.value.length
  const totalWorkHours = schedules.value.reduce((sum, s) => sum + (s.workHours || 0), 0)
  const avgWorkHours = totalSchedules > 0 ? (totalWorkHours / totalSchedules).toFixed(1) : 0

  const uniqueTechnicians = new Set(schedules.value.map(s => s.technicianId))
  const maxPossibleHours = uniqueTechnicians.size * 8
  const utilizationRate = maxPossibleHours > 0 ? ((totalWorkHours / maxPossibleHours) * 100).toFixed(1) : 0

  stats.value = {
    totalSchedules,
    totalWorkHours: parseFloat(totalWorkHours.toFixed(1)),
    avgWorkHours: parseFloat(avgWorkHours),
    utilizationRate: parseFloat(utilizationRate),
    byTechnician: [],
    byDate: []
  }
}

const getSchedulesForDate = (dateStr: string) => {
  if (!dateStr) return []
  return schedules.value.filter(s => s.workDate === dateStr)
}

const getWeekSchedules = (dateStr: string, timeStr: string) => {
  const hour = parseInt(timeStr.split(':')[0])
  return schedules.value.filter(s => {
    if (s.workDate !== dateStr) return false
    const scheduleHour = parseInt(s.startTime.split(':')[0])
    return scheduleHour === hour
  })
}

const getShiftTypeClass = (shiftType: string) => {
  const classes: Record<string, string> = {
    morning: 'bg-morning',
    afternoon: 'bg-afternoon',
    evening: 'bg-evening',
    full_day: 'bg-full-day',
    flexible: 'bg-flexible'
  }
  return classes[shiftType] || ''
}

const getShiftTypeLabel = (shiftType: string) => {
  const labels: Record<string, string> = {
    morning: '早班',
    afternoon: '中班',
    evening: '晚班',
    full_day: '全天',
    flexible: '弹性'
  }
  return labels[shiftType] || shiftType
}

const getDayLabel = (dateStr: string) => {
  const date = dayjs(dateStr)
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${dayNames[date.day()]} ${date.format('MM-DD')}`
}

const handleViewModeChange = (mode: 'day' | 'week' | 'month') => {
  viewMode.value = mode
  fetchSchedules()
}

const handlePrev = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'week').toDate()
  } else {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'day').toDate()
  }
  fetchSchedules()
}

const handleNext = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).add(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).add(1, 'week').toDate()
  } else {
    currentDate.value = dayjs(currentDate.value).add(1, 'day').toDate()
  }
  fetchSchedules()
}

const handleToday = () => {
  currentDate.value = new Date()
  fetchSchedules()
}

const handleTechnicianFilter = (techId?: number) => {
  filterTechnicianId.value = techId
  fetchSchedules()
}

const handleCreateSchedule = () => {
  isEditing.value = false
  Object.assign(scheduleForm, {
    id: undefined,
    technicianId: undefined,
    workDate: dayjs(currentDate.value).format('YYYY-MM-DD'),
    shiftType: 'morning',
    startTime: '09:00',
    endTime: '18:00',
    workHours: 8,
    notes: ''
  })
  dialogVisible.value = true
}

const handleEditSchedule = (schedule: TechnicianSchedule) => {
  isEditing.value = true
  Object.assign(scheduleForm, {
    id: schedule.id,
    technicianId: schedule.technicianId,
    workDate: schedule.workDate,
    shiftType: schedule.shiftType,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    workHours: schedule.workHours,
    notes: schedule.notes || ''
  })
  dialogVisible.value = true
}

const handleDialogClose = () => {
  dialogVisible.value = false
}

const handleTechnicianPickerChange = (e: any) => {
  const index = e.detail.value
  if (index >= 0 && index < technicians.value.length) {
    scheduleForm.technicianId = technicians.value[index].id
  }
}

const handleWorkDateChange = (e: any) => {
  scheduleForm.workDate = e.detail.value
}

const handleShiftTypePickerChange = (e: any) => {
  const index = e.detail.value
  if (index >= 0 && index < shiftTypeOptions.length) {
    scheduleForm.shiftType = shiftTypeOptions[index].value as ShiftType
  }
}

const handleStartTimeChange = (e: any) => {
  scheduleForm.startTime = e.detail.value
}

const handleEndTimeChange = (e: any) => {
  scheduleForm.endTime = e.detail.value
}

const handleSubmitSchedule = async () => {
  if (!scheduleForm.technicianId) {
    uni.showToast({ title: '请选择技师', icon: 'none' })
    return
  }
  if (!scheduleForm.workDate) {
    uni.showToast({ title: '请选择日期', icon: 'none' })
    return
  }
  if (!scheduleForm.startTime || !scheduleForm.endTime) {
    uni.showToast({ title: '请选择时间', icon: 'none' })
    return
  }

  try {
    submitting.value = true

    const conflict = await checkScheduleConflict(
      scheduleForm.technicianId!,
      scheduleForm.workDate,
      scheduleForm.startTime,
      scheduleForm.endTime,
      isEditing.value ? scheduleForm.id : undefined
    )

    if (conflict) {
      const confirmed = await new Promise<boolean>((resolve) => {
        uni.showModal({
          title: '提示',
          content: '该时间段已存在排班，是否继续？',
          success: (res) => resolve(res.confirm)
        })
      })

      if (!confirmed) return
    }

    if (isEditing.value && scheduleForm.id) {
      await updateSchedule(scheduleForm.id, {
        technicianId: scheduleForm.technicianId,
        workDate: scheduleForm.workDate,
        shiftType: scheduleForm.shiftType,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        workHours: scheduleForm.workHours,
        notes: scheduleForm.notes
      })
      uni.showToast({ title: '更新成功', icon: 'success' })
    } else {
      await createSchedule({
        technicianId: scheduleForm.technicianId!,
        workDate: scheduleForm.workDate,
        shiftType: scheduleForm.shiftType,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        workHours: scheduleForm.workHours,
        notes: scheduleForm.notes
      })
      uni.showToast({ title: '创建成功', icon: 'success' })
    }

    dialogVisible.value = false
    fetchSchedules()
  } catch (error: any) {
    console.error('保存排班失败:', error)
    uni.showToast({ title: error.message || '保存失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchTechnicians()
  fetchSchedules()
})
</script>

<style scoped lang="scss">
.schedule-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.stat-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.stat-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;

  &.bg-blue { background: #e3f2fd; }
  &.bg-green { background: #e8f5e9; }
  &.bg-orange { background: #fff3e0; }
  &.bg-red { background: #ffebee; }
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.filter-container {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.view-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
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

.filter-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.date-nav {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.nav-btn {
  font-size: 40rpx;
  color: #666;
  padding: 8rpx 16rpx;
}

.date-label {
  font-size: 30rpx;
  font-weight: 500;
  color: #333;
}

.add-btn {
  background: #1989fa;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  padding: 16rpx 32rpx;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.btn-icon {
  font-size: 32rpx;
  font-weight: 600;
}

.technician-filter {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.tech-scroll {
  white-space: nowrap;
}

.tech-options {
  display: flex;
  gap: 16rpx;
}

.tech-option {
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
  font-size: 28rpx;
  color: #666;
  white-space: nowrap;

  &.active {
    background: #1989fa;
    color: #fff;
  }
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

.month-view,
.week-view,
.day-view {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.month-view {
  padding: 20rpx;
}

.calendar-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8rpx;
  margin-bottom: 16rpx;
}

.weekday-name {
  text-align: center;
  font-size: 24rpx;
  color: #666;
  padding: 12rpx 0;
}

.calendar-grid {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.calendar-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8rpx;
}

.calendar-day {
  min-height: 160rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 12rpx;

  &.today {
    background: #e3f2fd;
    border: 2rpx solid #1989fa;
  }

  &.other-month {
    opacity: 0.3;
  }
}

.day-number {
  font-size: 24rpx;
  font-weight: 500;
  color: #333;

  &.today-text {
    color: #1989fa;
    font-weight: 600;
  }
}

.day-schedules {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  margin-top: 8rpx;
}

.schedule-tag {
  padding: 8rpx 12rpx;
  border-radius: 4rpx;
  font-size: 20rpx;
  cursor: pointer;

  &.bg-morning { background: #e3f2fd; color: #1976d2; }
  &.bg-afternoon { background: #fff3e0; color: #f57c00; }
  &.bg-evening { background: #f3e5f5; color: #7b1fa2; }
  &.bg-full-day { background: #e8f5e9; color: #388e3c; }
  &.bg-flexible { background: #fce4ec; color: #c2185b; }
}

.schedule-tech {
  display: block;
  font-weight: 500;
  margin-bottom: 4rpx;
}

.schedule-time {
  font-size: 18rpx;
  opacity: 0.8;
}

.week-view,
.day-view {
  overflow-x: auto;
}

.week-header,
.day-header {
  display: grid;
  gap: 8rpx;
  padding: 20rpx;
  background: #fafafa;
  border-bottom: 2rpx solid #e0e0e0;
}

.week-header {
  grid-template-columns: 100rpx repeat(7, 1fr);
}

.day-header {
  grid-template-columns: 120rpx repeat(auto-fill, minmax(150rpx, 1fr));
}

.time-column {
  font-size: 24rpx;
  font-weight: 500;
  color: #666;
  display: flex;
  align-items: center;
}

.day-column,
.tech-column {
  text-align: center;
  padding: 12rpx;
}

.day-column.today {
  background: #e3f2fd;
  border-radius: 8rpx;
}

.day-label,
.tech-name-header {
  font-size: 24rpx;
  font-weight: 500;
  color: #333;
}

.week-body,
.day-body {
  display: flex;
  flex-direction: column;
}

.time-row {
  display: grid;
  gap: 8rpx;
  padding: 12rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.week-body .time-row {
  grid-template-columns: 100rpx repeat(7, 1fr);
}

.day-body .time-row {
  grid-template-columns: 120rpx repeat(auto-fill, minmax(150rpx, 1fr));
}

.time-cell {
  font-size: 24rpx;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
}

.schedule-cell {
  min-height: 80rpx;
  padding: 8rpx;

  &.today {
    background: #f5f9ff;
    border-radius: 8rpx;
  }
}

.schedule-item {
  padding: 12rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  margin-bottom: 8rpx;
  cursor: pointer;

  &.bg-morning { background: #e3f2fd; color: #1976d2; }
  &.bg-afternoon { background: #fff3e0; color: #f57c00; }
  &.bg-evening { background: #f3e5f5; color: #7b1fa2; }
  &.bg-full-day { background: #e8f5e9; color: #388e3c; }
  &.bg-flexible { background: #fce4ec; color: #c2185b; }
}

.tech-name {
  display: block;
  font-weight: 500;
  margin-bottom: 4rpx;
}

.shift-label {
  font-size: 20rpx;
  opacity: 0.9;
}

.time-range {
  font-size: 18rpx;
  opacity: 0.8;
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
.form-input,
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
