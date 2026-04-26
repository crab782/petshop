<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCalendar,
  ElCard,
  ElTag,
  ElMessage,
  ElDialog,
  ElDescriptions,
  ElDescriptionsItem,
  ElButton,
  ElRadioGroup,
  ElRadioButton
} from 'element-plus'
import { getCalendarData } from '@/api/merchant/pms/appointment'
import dayjs from 'dayjs'

interface Appointment {
  id: number
  userName: string
  petName: string
  serviceItemName: string
  appointmentTime: string
  status: string
  technicianName?: string
}

const router = useRouter()
const appointments = ref<Appointment[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const selectedDate = ref<Date | null>(null)
const selectedAppointments = ref<Appointment[]>([])
const viewMode = ref('month')

const currentDate = ref(new Date())

const calendarData = computed(() => {
  const data: Record<string, Appointment[]> = {}
  appointments.value.forEach(apt => {
    const dateKey = dayjs(apt.appointmentTime).format('YYYY-MM-DD')
    if (!data[dateKey]) {
      data[dateKey] = []
    }
    data[dateKey].push(apt)
  })
  return data
})

const fetchCalendarData = async () => {
  loading.value = true
  try {
    const start = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD')
    const end = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD')
    
    const res = await getCalendarData({
      startDate: start,
      endDate: end
    })
    appointments.value = res || []
  } catch (error) {
    console.error('获取日历数据失败:', error)
    ElMessage.error('获取日历数据失败')
    appointments.value = []
  } finally {
    loading.value = false
  }
}

const handleDateSelect = (date: Date) => {
  selectedDate.value = date
  const dateKey = dayjs(date).format('YYYY-MM-DD')
  selectedAppointments.value = calendarData.value[dateKey] || []
  dialogVisible.value = true
}

const handleViewDetail = (appointmentId: number) => {
  router.push(`/merchant/appointments/edit/${appointmentId}`)
}

const closeDialog = () => {
  dialogVisible.value = false
  selectedDate.value = null
  selectedAppointments.value = []
}

const getStatusType = (status: string): 'primary' | 'warning' | 'success' | 'info' => {
  const map: Record<string, 'primary' | 'warning' | 'success' | 'info'> = {
    pending: 'warning',
    confirmed: 'primary',
    checked_in: 'warning',
    in_service: 'primary',
    completed: 'success',
    cancelled: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
    checked_in: '排队中',
    in_service: '服务中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const renderCalendarContent = (data: { day: number, date: Date }) => {
  const dateKey = dayjs(data.date).format('YYYY-MM-DD')
  const dayAppointments = calendarData.value[dateKey] || []
  
  return `
    <div class="calendar-cell">
      <div class="calendar-day">${data.day}</div>
      <div class="calendar-appointments">
        ${dayAppointments.slice(0, 3).map((apt: Appointment) => `
          <div class="calendar-appointment-item">
            <span class="appointment-pet">${apt.petName}</span>
            <span class="appointment-service">${apt.serviceItemName}</span>
          </div>
        `).join('')}
        ${dayAppointments.length > 3 ? `<div class="calendar-more">+${dayAppointments.length - 3} 更多</div>` : ''}
      </div>
    </div>
  `
}

const handlePrev = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).subtract(1, 'week').toDate()
  }
  fetchCalendarData()
}

const handleNext = () => {
  if (viewMode.value === 'month') {
    currentDate.value = dayjs(currentDate.value).add(1, 'month').toDate()
  } else if (viewMode.value === 'week') {
    currentDate.value = dayjs(currentDate.value).add(1, 'week').toDate()
  }
  fetchCalendarData()
}

const handleToday = () => {
  currentDate.value = new Date()
  fetchCalendarData()
}

onMounted(() => {
  fetchCalendarData()
})
</script>

<template>
  <div class="appointment-calendar">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">预约日历</span>
          <div class="header-actions">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button value="month">月</el-radio-button>
              <el-radio-button value="week">周</el-radio-button>
            </el-radio-group>
            <el-button size="small" @click="handlePrev">上月</el-button>
            <el-button size="small" @click="handleToday">今天</el-button>
            <el-button size="small" @click="handleNext">下月</el-button>
          </div>
        </div>
      </template>

      <el-calendar v-model="currentDate" @change="fetchCalendarData">
        <template #date-cell="{ data }">
          <div class="calendar-cell" @click="handleDateSelect(data.date)">
            <div class="calendar-day">{{ data.day }}</div>
            <div class="calendar-appointments">
              <template v-if="calendarData[dayjs(data.date).format('YYYY-MM-DD')]">
                <div
                  v-for="apt in calendarData[dayjs(data.date).format('YYYY-MM-DD')].slice(0, 3)"
                  :key="apt.id"
                  class="calendar-appointment-item"
                >
                  <span class="appointment-pet">{{ apt.petName }}</span>
                  <span class="appointment-service">{{ apt.serviceItemName }}</span>
                </div>
                <div
                  v-if="calendarData[dayjs(data.date).format('YYYY-MM-DD')].length > 3"
                  class="calendar-more"
                >
                  +{{ calendarData[dayjs(data.date).format('YYYY-MM-DD')].length - 3 }} 更多
                </div>
              </template>
            </div>
          </div>
        </template>
      </el-calendar>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="selectedDate ? dayjs(selectedDate).format('YYYY 年 MM 月 DD 日') : '预约详情'"
      width="800px"
      @close="closeDialog"
    >
      <div v-if="selectedAppointments.length > 0">
        <el-table :data="selectedAppointments" style="width: 100%">
          <el-table-column prop="id" label="预约编号" width="100" />
          <el-table-column prop="userName" label="用户" width="120" />
          <el-table-column prop="petName" label="宠物" width="100" />
          <el-table-column prop="serviceItemName" label="服务" min-width="150" />
          <el-table-column label="预约时间" width="160">
            <template #default="{ row }">
              {{ dayjs(row.appointmentTime).format('HH:mm') }}
            </template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleViewDetail(row.id)">
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-else>
        <el-empty description="当天暂无预约" />
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.appointment-calendar {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.calendar-cell {
  cursor: pointer;
  padding: 4px;
  min-height: 80px;
}

.calendar-cell:hover {
  background-color: #f5f7fa;
}

.calendar-day {
  font-weight: 600;
  margin-bottom: 4px;
}

.calendar-appointments {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.calendar-appointment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 4px;
  background-color: #ecf5ff;
  border-radius: 4px;
  font-size: 12px;
}

.appointment-pet {
  color: #409eff;
  font-weight: 500;
}

.appointment-service {
  color: #909399;
  font-size: 11px;
}

.calendar-more {
  color: #909399;
  font-size: 12px;
  text-align: center;
  margin-top: 2px;
}

:deep(.el-calendar-table__today) {
  font-weight: bold;
}

:deep(.el-calendar-table__current-month) {
  color: #303133;
}
</style>
