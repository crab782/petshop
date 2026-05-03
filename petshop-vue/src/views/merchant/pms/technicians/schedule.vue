<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Plus } from 'lucide-vue-next'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import zhCN from '@fullcalendar/core/locales/zh-cn'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  getSchedules,
  createSchedule,
  deleteSchedule,
  getTechnicianList
} from '@/api/pms/technician'
import type { CalendarOptions, EventClickArg, DateSelectArg } from '@fullcalendar/core'

interface Technician {
  id: number
  name: string
  technicianType: string
}

interface Schedule {
  id: number
  technicianId: number
  technicianName: string
  workDate: string
  startTime: string
  endTime: string
  scheduleType: string
}

const calendarRef = ref()
const scheduleDialogVisible = ref(false)
const submitting = ref(false)
const isEdit = ref(false)
const currentScheduleId = ref<number | null>(null)

const technicianList = ref<Technician[]>([])
const schedules = ref<Schedule[]>([])

const stats = reactive({
  workHours: 0,
  restDays: 0
})

const filterForm = reactive({
  technicianId: null as number | null
})

const scheduleForm = reactive({
  technicianId: null as number | null,
  workDate: '',
  startTime: '',
  endTime: '',
  scheduleType: 'day'
})

const calendarOptions: any = {
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  locale: zhCN,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay'
  },
  events: [],
  selectable: true,
  editable: false
}

const fetchTechnicians = async () => {
  try {
    const res = await getTechnicianList({})
    technicianList.value = res.data || []
  } catch (error) {
    toast.error('获取技师列表失败')
  }
}

const fetchSchedules = async () => {
  try {
    const params: any = {}
    if (filterForm.technicianId) {
      params.technicianId = filterForm.technicianId
    }
    const res = await getSchedules(params)
    schedules.value = res.data || []
    
    calendarOptions.events = schedules.value.map(schedule => ({
      id: schedule.id.toString(),
      title: `${schedule.technicianName} - ${getScheduleTypeLabel(schedule.scheduleType)}`,
      start: `${schedule.workDate}T${schedule.startTime || '09:00'}`,
      end: `${schedule.workDate}T${schedule.endTime || '18:00'}`,
      backgroundColor: getScheduleColor(schedule.scheduleType),
      extendedProps: schedule
    }))

    calculateStats()
  } catch (error) {
    toast.error('获取排班列表失败')
  }
}

const calculateStats = () => {
  const totalHours = schedules.value.reduce((sum, s) => {
    if (s.scheduleType === 'rest') return sum
    const start = s.startTime || '09:00'
    const end = s.endTime || '18:00'
    const [startHour, startMin] = start.split(':').map(Number)
    const [endHour, endMin] = end.split(':').map(Number)
    const hours = (endHour * 60 + endMin) - (startHour * 60 + startMin)
    return sum + (hours / 60)
  }, 0)

  const restDays = schedules.value.filter(s => s.scheduleType === 'rest').length

  stats.workHours = Math.round(totalHours * 10) / 10
  stats.restDays = restDays
}

const handleAddSchedule = () => {
  isEdit.value = false
  currentScheduleId.value = null
  Object.assign(scheduleForm, {
    technicianId: filterForm.technicianId,
    workDate: '',
    startTime: '09:00',
    endTime: '18:00',
    scheduleType: 'day'
  })
  scheduleDialogVisible.value = true
}

const handleDateClick = (arg: DateSelectArg) => {
  isEdit.value = false
  currentScheduleId.value = null
  scheduleForm.workDate = arg.dateStr
  scheduleForm.startTime = '09:00'
  scheduleForm.endTime = '18:00'
  scheduleForm.scheduleType = 'day'
  if (filterForm.technicianId) {
    scheduleForm.technicianId = filterForm.technicianId
  }
  scheduleDialogVisible.value = true
}

const handleEventClick = (arg: EventClickArg) => {
  const schedule = (arg.event.extendedProps as Schedule)
  isEdit.value = true
  currentScheduleId.value = schedule.id
  Object.assign(scheduleForm, {
    technicianId: schedule.technicianId,
    workDate: schedule.workDate,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
    scheduleType: schedule.scheduleType
  })
  scheduleDialogVisible.value = true
}

const handleScheduleSubmit = async () => {
  try {
    submitting.value = true
    const data = {
      ...scheduleForm,
      workDate: scheduleForm.workDate,
      startTime: scheduleForm.startTime,
      endTime: scheduleForm.endTime
    }

    await createSchedule(data)
    toast.success('保存成功')
    scheduleDialogVisible.value = false
    fetchSchedules()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

const handleDeleteSchedule = async (id: number) => {
  try {
    if (confirm('确定要删除该排班吗？')) {
      await deleteSchedule(id)
      toast.success('删除成功')
      fetchSchedules()
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

const getScheduleTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    day: '白班',
    night: '晚班',
    full_day: '全天',
    rest: '休息'
  }
  return map[type] || type
}

const getScheduleColor = (type: string): string => {
  const map: Record<string, string> = {
    day: '#409EFF',
    night: '#673AB0',
    full_day: '#E6A23C',
    rest: '#909399'
  }
  return map[type] || '#409EFF'
}

onMounted(() => {
  fetchTechnicians()
  fetchSchedules()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader>
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle>排班管理</CardTitle>
          <Button @click="handleAddSchedule">
            <Plus class="w-4 h-4 mr-2" />
            添加排班
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-3 mb-4">
          <Select v-model="filterForm.technicianId" @update:model-value="fetchSchedules">
            <SelectTrigger class="w-[200px]">
              <SelectValue placeholder="选择技师" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                {{ tech.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <div class="flex items-center gap-4">
          <Badge variant="outline">工作时长：{{ stats.workHours }}小时</Badge>
          <Badge variant="secondary">休息天数：{{ stats.restDays }}天</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <FullCalendar
          ref="calendarRef"
          :options="calendarOptions"
        />
      </CardContent>
    </Card>

    <Dialog v-model:open="scheduleDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? '编辑排班' : '添加排班' }}</DialogTitle>
        </DialogHeader>
        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label>技师</Label>
            <Select v-model="scheduleForm.technicianId" :disabled="isEdit">
              <SelectTrigger><SelectValue placeholder="选择技师" /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="tech in technicianList" :key="tech.id" :value="tech.id">
                  {{ tech.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="space-y-2">
            <Label>日期</Label>
            <Input v-model="scheduleForm.workDate" type="date" />
          </div>
          <div class="space-y-2">
            <Label>开始时间</Label>
            <Input v-model="scheduleForm.startTime" type="time" />
          </div>
          <div class="space-y-2">
            <Label>结束时间</Label>
            <Input v-model="scheduleForm.endTime" type="time" />
          </div>
          <div class="space-y-2">
            <Label>排班类型</Label>
            <Select v-model="scheduleForm.scheduleType">
              <SelectTrigger><SelectValue placeholder="选择排班类型" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="day">白班</SelectItem>
                <SelectItem value="night">晚班</SelectItem>
                <SelectItem value="full_day">全天</SelectItem>
                <SelectItem value="rest">休息</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="scheduleDialogVisible = false">取消</Button>
          <Button :disabled="submitting" @click="handleScheduleSubmit">{{ submitting ? '提交中...' : '确定' }}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
:deep(.fc) {
  font-family: inherit;
}

:deep(.fc-toolbar) {
  margin-bottom: 1.5em;
}

:deep(.fc-button-primary) {
  background-color: #3b82f6;
  border-color: #3b82f6;
}

:deep(.fc-button-primary:hover) {
  background-color: #2563eb;
  border-color: #2563eb;
}

:deep(.fc-daygrid-day-number) {
  color: #374151;
}

:deep(.fc-col-header-cell-cushion) {
  color: #374151;
}
</style>
