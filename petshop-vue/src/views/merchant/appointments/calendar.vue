<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { Calendar, ChevronLeft, ChevronRight, MapPin } from 'lucide-vue-next'
import { getCalendarData } from '@/api/merchant/pms/appointment'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import dayjs from 'dayjs'

const currentDate = ref(new Date())
const loading = ref(false)
const selectedDate = ref(dayjs().format('YYYY-MM-DD'))
const monthData = ref<any[]>([])

const monthName = computed(() => {
  return dayjs(currentDate.value).format('YYYY年MM月')
})

const statusColors = {
  pending: '#e6a23c',
  confirmed: '#409eff',
  checked_in: '#67c23a',
  in_service: '#909399',
  completed: '#409eff',
  cancelled: '#f56c6c'
}

const appointmentCountByDate = computed(() => {
  const countMap = {} as Record<string, number>
  monthData.value.forEach(day => {
    day.appointments?.forEach((apt: any) => {
      const date = dayjs(apt.appointmentTime).format('YYYY-MM-DD')
      countMap[date] = (countMap[date] || 0) + 1
    })
  })
  return countMap
})

const hasAppointments = computed(() => (date: string) => {
  return appointmentCountByDate.value[date] > 0
})

const fetchCalendar = async () => {
  loading.value = true
  try {
    const startOfMonth = dayjs(currentDate.value).startOf('month').format('YYYY-MM-DD')
    const endOfMonth = dayjs(currentDate.value).endOf('month').format('YYYY-MM-DD')
    
    const res = await getCalendarData({
      startDate: startOfMonth,
      endDate: endOfMonth
    })
    monthData.value = res || []
  } catch (error) {
    console.error('获取日历数据失败:', error)
    toast.error('获取日历数据失败')
    monthData.value = []
  } finally {
    loading.value = false
  }
}

const prevMonth = async () => {
  currentDate.value = dayjs(currentDate.value).subtract(1, 'month').toDate()
  await fetchCalendar()
}

const nextMonth = async () => {
  currentDate.value = dayjs(currentDate.value).add(1, 'month').toDate()
  await fetchCalendar()
}

const handleDateClick = (day: any) => {
  if (day.isCurrentMonth) {
    selectedDate.value = dayjs(day.date).format('YYYY-MM-DD')
  }
}

const getDayAppointments = (day: any) => {
  return day.appointments || []
}

onMounted(() => {
  fetchCalendar()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardContent class="pt-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-semibold text-gray-900">预约日历</h2>
          <div class="flex items-center gap-2">
            <button @click="prevMonth" class="p-2 hover:bg-gray-100 rounded-md">
              <ChevronLeft class="h-5 w-5 text-gray-600" />
            </button>
            <span class="text-lg font-medium text-gray-900 w-40 text-center">{{ monthName }}</span>
            <button @click="nextMonth" class="p-2 hover:bg-gray-100 rounded-md">
              <ChevronRight class="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div class="calendar-grid">
          <div class="calendar-header">
            <div v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day" class="calendar-header-cell">
              {{ day }}
            </div>
          </div>
          <div class="calendar-body">
            <div
              v-for="(day, index) in monthData"
              :key="index"
              class="calendar-cell"
              :class="{
                'not-current-month': !day.isCurrentMonth,
                'is-today': day.isToday,
                'is-selected': dayjs(day.date).format('YYYY-MM-DD') === selectedDate
              }"
              @click="handleDateClick(day)"
            >
              <div class="calendar-day">{{ dayjs(day.date).format('D') }}</div>
              <div v-if="hasAppointments(dayjs(day.date).format('YYYY-MM-DD'))" class="calendar-dots">
                <span class="calendar-dot"></span>
              </div>
              <div class="calendar-tooltip" v-if="getDayAppointments(day).length > 0">
                <div v-for="apt in getDayAppointments(day)" :key="apt.appointmentId" class="tooltip-item">
                  <span class="tooltip-status" :style="{ backgroundColor: statusColors[apt.status as keyof typeof statusColors] }"></span>
                  <span class="tooltip-time">{{ dayjs(apt.appointmentTime).format('HH:mm') }}</span>
                  <span class="tooltip-name">{{ apt.userName }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardContent class="pt-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">
          <Calendar class="h-5 w-5 mr-2 inline" />
          {{ selectedDate }} 预约列表
        </h3>
        <div class="border rounded-lg overflow-hidden">
          <table class="w-full">
            <thead class="bg-gray-50 border-b">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-24">时间</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">用户</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500">服务项目</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium text-gray-500 w-28">位置</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!loading && monthData.filter(d => dayjs(d.date).format('YYYY-MM-DD') === selectedDate)[0]?.appointments?.length === 0">
                <td colspan="5" class="px-4 py-8 text-center text-gray-500">该日期暂无预约</td>
              </tr>
              <tr v-for="apt in monthData.filter(d => dayjs(d.date).format('YYYY-MM-DD') === selectedDate)[0]?.appointments || []" :key="apt.appointmentId" class="border-b hover:bg-gray-50">
                <td class="px-4 py-3 text-sm">{{ dayjs(apt.appointmentTime).format('HH:mm') }}</td>
                <td class="px-4 py-3 text-sm">{{ apt.userName }}</td>
                <td class="px-4 py-3 text-sm">{{ apt.serviceItemName }}</td>
                <td class="px-4 py-3">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium" :style="{ backgroundColor: statusColors[apt.status as keyof typeof statusColors] + '20', color: statusColors[apt.status as keyof typeof statusColors] }">
                    {{ apt.statusName }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm">
                  <div class="flex items-center">
                    <MapPin class="h-4 w-4 mr-1 text-gray-400" />
                    {{ apt.location || '-' }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
.calendar-grid {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.calendar-header {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.calendar-header-cell {
  padding: 12px;
  text-align: center;
  font-weight: 500;
  color: #6b7280;
  font-size: 14px;
}

.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  min-height: 600px;
}

.calendar-cell {
  position: relative;
  padding: 8px;
  min-height: 100px;
  border-right: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  cursor: pointer;
  transition: background-color 0.2s;
}

.calendar-cell:hover {
  background-color: #f9fafb;
}

.calendar-cell:nth-child(7n) {
  border-right: none;
}

.not-current-month {
  background-color: #fafafa;
  color: #9ca3af;
}

.not-current-month .calendar-day {
  color: #9ca3af;
}

.is-today {
  background-color: #f0f9ff;
}

.is-today .calendar-day {
  background-color: #3b82f6;
  color: white;
}

.is-selected {
  background-color: #dbeafe;
}

.calendar-day {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 4px;
}

.calendar-dots {
  display: flex;
  justify-content: center;
  gap: 4px;
  margin-top: 4px;
}

.calendar-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #3b82f6;
}

.calendar-tooltip {
  display: none;
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background-color: #1f2937;
  color: white;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  z-index: 10;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.calendar-cell:hover .calendar-tooltip {
  display: block;
}

.tooltip-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
}

.tooltip-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.tooltip-time {
  font-weight: 500;
}

.tooltip-name {
  opacity: 0.8;
}
</style>
